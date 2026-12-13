/*
 * Peek's shop reader. The apps run it in the web view a reader signed in to their shop with, on the pages the shop's
 * rules name (shared/shop-import/<shop>.json: `paths` and `read`), and get back what the page shows: on the orders
 * page, its packages and their Track links; on a Track page, that package's number, carrier, status and updates. The
 * rules are data (selectors, query parameter names, JSON paths, regular expressions and words); this file is the only
 * code, and it ships inside the apps. It never reads a form field, and reads nothing on a page with a password field.
 *
 * Called as `(<this file>)(document, location.href, rules, site, Date.now())`. It uses nothing from the page's
 * scripts, so the same file runs in the iPhone app's content world, Android's WebView and the tests' jsdom.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- the apps evaluate this file as an expression.
(function peekShopReader(doc, url, rules, siteName, now) {
  'use strict';

  var SCHEMA = 1;
  var MOST_PACKAGES = 40;
  var MOST_ORDER_ITEMS = 20;
  var MOST_PACKAGE_ITEMS = 10;
  var MOST_UPDATES = 50;
  var DAY_MS = 24 * 60 * 60 * 1000;

  rules = rules || {};
  var read = rules.read || {};
  var paths = rules.paths || {};
  var site = (rules.sites || []).filter(function (entry) { return entry.site === siteName; })[0] || {};
  var hosts = (site.hosts || []).map(function (host) { return String(host).toLowerCase(); });
  var here = address(url);

  function list(value) {
    return Array.isArray(value) ? value : value === undefined || value === null ? [] : [value];
  }

  /** Whitespace collapsed and the text cut to `most` characters, or null for none. */
  function clean(value, most) {
    if (typeof value !== 'string') return null;
    var text = value.replace(/[\s\u00a0\u200b\u200e\u200f]+/g, ' ').trim();
    if (!text) return null;
    var chars = Array.from(text);
    return chars.length > most ? chars.slice(0, most).join('').trim() : text;
  }

  /** Lowercase, without accents, punctuation or typographic apostrophes: how words are compared. */
  function fold(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[\u2019']/g, '\'').replace(/[.,;:!?()]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function address(value) {
    try {
      return new URL(value, here ? here.href : undefined);
    } catch {
      return null;
    }
  }

  /** An address on this site's own hosts, over https. */
  function onSite(value) {
    var target = address(value);
    return target && target.protocol === 'https:' && hosts.indexOf(target.hostname.toLowerCase()) >= 0 ? target : null;
  }

  function under(path, prefix) {
    return typeof prefix === 'string' && prefix !== '' && (path === prefix || path.indexOf(prefix.replace(/\/$/, '') + '/') === 0);
  }

  /**
   * An address's path as the rules' `paths` name it: without the language segment a shop puts first when the reader
   * picked a language other than the site's own (Amazon's `/-/en/`), which the rules' `language` pattern finds.
   */
  function pathOf(target) {
    var path = target ? target.pathname : '';
    if (typeof paths.language !== 'string' || !paths.language) return path;
    try {
      return path.replace(new RegExp(paths.language), '') || '/';
    } catch {
      return path;
    }
  }

  // A rule's place on the page: a CSS selector, whose text is read, or `{ css, attr }`, whose attribute is.
  function css(entry) {
    return typeof entry === 'string' ? entry : entry && entry.css;
  }

  function valueOf(element, entry) {
    var attr = entry && typeof entry === 'object' ? entry.attr : null;
    return attr ? element.getAttribute(attr) : element.textContent;
  }

  function select(root, entry, one) {
    try {
      return one ? root.querySelector(css(entry)) : Array.prototype.slice.call(root.querySelectorAll(css(entry)));
    } catch {
      return one ? null : [];
    }
  }

  /** Every element the rules' selectors find under `root`, once each, in the page's order. */
  function all(root, entries) {
    var found = [];
    list(entries).forEach(function (entry) {
      select(root, entry).forEach(function (element) {
        if (found.indexOf(element) < 0) found.push(element);
      });
    });
    return found.sort(function (a, b) {
      return a === b ? 0 : a.compareDocumentPosition(b) & 4 ? -1 : 1;
    });
  }

  /** The text of the first selector, in the rules' order, that finds some under `root`. */
  function first(root, entries, most) {
    var picked = null;
    list(entries).some(function (entry) {
      return select(root, entry).some(function (element) {
        picked = clean(valueOf(element, entry), most);
        return picked !== null;
      });
    });
    return picked;
  }

  function closest(element, entries) {
    var found = null;
    list(entries).some(function (entry) {
      try {
        found = element.closest(css(entry));
      } catch {
        found = null;
      }
      return found !== null;
    });
    return found;
  }

  function param(target, names) {
    var value = null;
    list(names).some(function (name) {
      value = clean(target.searchParams.get(name), 80);
      return value !== null;
    });
    return value;
  }

  // The orders page: one package per Track link, with the items and status line of the box it sits in.

  function trackLink(target) {
    var orders = read.orders || {};
    var path = pathOf(target);
    var tracks = list(orders.trackPaths).concat(list(paths.track));
    if (!tracks.some(function (prefix) { return under(path, prefix); })) return false;
    return !list(orders.skipPaths).some(function (part) { return path.indexOf(part) >= 0; });
  }

  function itemsOf(root, most) {
    var items = [];
    list((read.orders || {}).items).some(function (entry) {
      select(root, entry).forEach(function (element) {
        var name = clean(valueOf(element, entry), 120);
        if (name && items.indexOf(name) < 0 && items.length < most) items.push(name);
      });
      return items.length > 0;
    });
    return items;
  }

  /** The order number a card shows, found by the rules' pattern in its text and links. */
  function orderNumberOf(card) {
    var pattern;
    try {
      pattern = new RegExp((read.orders || {}).orderPattern || '$^');
    } catch {
      return null;
    }
    var texts = [card.textContent].concat(select(card, 'a[href]').map(function (link) { return link.getAttribute('href'); }));
    var found = null;
    texts.some(function (text) {
      var match = pattern.exec(String(text || ''));
      found = match ? match[0] : null;
      return found !== null;
    });
    return found;
  }

  /** Whether an order has nothing to send (an e-book, a gift card): its number fits the rules' `nothingToSend`. */
  function nothingToSend(order) {
    try {
      return Boolean(order && (read.orders || {}).nothingToSend && new RegExp(read.orders.nothingToSend).test(order));
    } catch {
      return false;
    }
  }

  /** The day a card says the order was placed, as `2026-12-08`: the first of the rules' places that holds a date. */
  function placedOf(card) {
    var zone = site.timeZone && validZone(site.timeZone) ? site.timeZone : 'UTC';
    var tags = locales(null);
    var day = null;
    list((read.orders || {}).placed).some(function (entry) {
      return select(card, entry).some(function (element) {
        day = dayOf(clean(valueOf(element, entry), 120), tags, zone);
        return day !== null;
      });
    });
    return day ? day.year + '-' + pad(day.month + 1) + '-' + pad(day.day) : null;
  }

  /**
   * The orders on the page, each with its Track links' packages: an order card's number, day and items, and per package
   * the items and status line of the box its link sits in. An order with no Track link has no packages: not shipped
   * yet, or one with nothing to send (`nothing`). Without cards, the packages are grouped by the order their link names.
   */
  function ordersPage() {
    var rule = read.orders || {};
    var params = rule.params || {};
    var cards = all(doc, rule.card);
    var orders = cards.map(function (card) {
      return { order: orderNumberOf(card), placed: placedOf(card), items: itemsOf(card, MOST_ORDER_ITEMS), packages: [] };
    });
    var linkless = {};
    var seen = {};
    var count = 0;
    all(doc, rule.links).forEach(function (link) {
      if (count >= MOST_PACKAGES) return;
      var target = onSite(link.getAttribute('href'));
      if (!target || !trackLink(target)) return;
      var order = param(target, params.order);
      if (!order) return;
      var shipment = param(target, params.shipment);
      var item = param(target, params.item);
      var index = param(target, params.index);
      var key = [order, shipment || item || '', index || ''].join('/');
      if (seen[key]) return;
      seen[key] = true;
      count += 1;
      var box = closest(link, rule.box);
      var card = closest(link, rule.card);
      var at = card ? cards.indexOf(card) : -1;
      var entry = at >= 0 ? orders[at] : linkless[order];
      if (!entry) {
        entry = linkless[order] = { order: order, placed: null, items: [], packages: [] };
        orders.push(entry);
      }
      if (!entry.order) entry.order = order;
      entry.packages.push({
        order: order,
        shipment: shipment,
        item: item,
        index: index,
        track: target.href,
        items: itemsOf(box || link, MOST_PACKAGE_ITEMS),
        status: first(box || card || link, rule.status, 120),
      });
    });
    // A package whose box names no item has the order's, when it is the order's only package.
    orders.forEach(function (entry) {
      if (entry.packages.length === 1 && !entry.packages[0].items.length) entry.packages[0].items = entry.items.slice(0, MOST_PACKAGE_ITEMS);
      entry.packages.forEach(function (box) {
        box.items.forEach(function (name) {
          if (entry.items.indexOf(name) < 0 && entry.items.length < MOST_ORDER_ITEMS) entry.items.push(name);
        });
      });
    });
    orders.forEach(function (entry) {
      entry.nothing = !entry.packages.length && nothingToSend(entry.order);
    });
    var next = null;
    all(doc, rule.next).some(function (link) {
      var target = onSite(link.getAttribute('href'));
      next = target ? target.href : null;
      return next !== null;
    });
    return { page: 'orders', understood: orders.length > 0, orders: orders, next: next };
  }

  // A Track page: the state the shop renders it from (JSON in a script), the number and carrier it shows, its updates.

  function pageState() {
    var rule = (read.track || {}).state;
    if (!rule) return null;
    var state = null;
    select(doc, rule).some(function (script) {
      if (rule.attr && rule.key) {
        try {
          var tag = JSON.parse(script.getAttribute(rule.attr) || '');
          if (!tag || tag.key !== rule.key) return false;
        } catch {
          return false;
        }
      }
      try {
        state = JSON.parse(script.textContent || '');
      } catch {
        state = null;
      }
      return state !== null && typeof state === 'object';
    });
    return state && typeof state === 'object' ? state : null;
  }

  function at(state, jsonPath) {
    return String(jsonPath).split('.').reduce(function (value, key) {
      return value !== null && typeof value === 'object' ? value[key] : undefined;
    }, state);
  }

  function field(state, jsonPaths, most) {
    var none = list((read.track || {}).none);
    var picked = null;
    list(jsonPaths).some(function (jsonPath) {
      var value = at(state, jsonPath);
      if (typeof value === 'number') value = String(value);
      picked = typeof value === 'string' && none.indexOf(value) < 0 ? clean(value, most) : null;
      return picked !== null;
    });
    return picked;
  }

  /** The page's code with a stage in the rules' table, else its first code, and that stage. */
  function codeOf(state, jsonPaths) {
    var none = list((read.track || {}).none);
    var codes = rules.codes || {};
    var found = list(jsonPaths).map(function (jsonPath) { return at(state, jsonPath); }).filter(function (value) {
      return typeof value === 'string' && /^[A-Z0-9_]{1,64}$/.test(value) && none.indexOf(value) < 0;
    });
    var staged = found.filter(function (value) { return Object.prototype.hasOwnProperty.call(codes, value); })[0];
    var code = staged || found[0] || null;
    return { code: code, stage: staged ? codes[staged] : null };
  }

  function numberOf(text) {
    var pattern;
    try {
      pattern = new RegExp((read.track || {}).numberPattern || '^(?=[A-Z]*\\d)[A-Z0-9]{8,40}$');
    } catch {
      return null;
    }
    var words = String(text || '').split(/[\s:\u00a0]+/).map(function (word) { return word.toUpperCase(); });
    for (var index = words.length - 1; index >= 0; index--) {
      if (pattern.test(words[index])) return words[index];
    }
    return null;
  }

  function carrierOf(text) {
    if (!text) return null;
    var name = text;
    list((read.track || {}).carrierPrefixes).some(function (prefix) {
      try {
        var stripped = text.replace(new RegExp('^\\s*(?:' + prefix + ')\\s*:?\\s*', 'iu'), '');
        if (stripped !== text) {
          name = stripped;
          return true;
        }
      } catch {
        return false;
      }
      return false;
    });
    return clean(name, 60);
  }

  // Dates: the page's words for days and months, read with the languages the page and the site are in.

  function locales(state) {
    var found = [];
    [state && state.locale, doc.documentElement && doc.documentElement.getAttribute('lang')]
      .concat(list(site.locales)).concat(['en']).forEach(function (tag) {
        if (typeof tag !== 'string' || !tag) return;
        var locale = tag.replace('_', '-');
        try {
          locale = Intl.getCanonicalLocales(locale)[0];
        } catch {
          return;
        }
        if (found.indexOf(locale) < 0) found.push(locale);
      });
    return found;
  }

  function validZone(zone) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: zone }).format(0);
      return true;
    } catch {
      return false;
    }
  }

  /** The wall clock in `zone` at the instant `ms`. */
  function wall(zone, ms) {
    var parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(new Date(ms)).forEach(function (part) { parts[part.type] = Number(part.value); });
    return { year: parts.year, month: parts.month - 1, day: parts.day, hour: parts.hour % 24, minute: parts.minute, second: parts.second };
  }

  function offsetAt(zone, ms) {
    var clock = wall(zone, ms);
    return Math.round((Date.UTC(clock.year, clock.month, clock.day, clock.hour, clock.minute, clock.second) - Math.floor(ms / 1000) * 1000) / 60000);
  }

  function pad(value) {
    return (value < 10 ? '0' : '') + value;
  }

  /** `2026-12-12T14:30:00+01:00`: that wall clock time in `zone`, with the offset it had then. */
  function zoned(zone, year, month, day, hour, minute) {
    var local = Date.UTC(year, month, day, hour, minute);
    var offset = offsetAt(zone, local);
    var later = offsetAt(zone, local - offset * 60000);
    if (later !== offset) offset = later;
    var date = new Date(local);
    var sign = offset < 0 ? '-' : '+';
    var size = Math.abs(offset);
    return date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate()) + 'T'
      + pad(date.getUTCHours()) + ':' + pad(date.getUTCMinutes()) + ':00' + sign + pad(Math.floor(size / 60)) + ':' + pad(size % 60);
  }

  function monthNames(tags) {
    var names = [];
    tags.forEach(function (tag) {
      ['long', 'short'].forEach(function (width) {
        var format;
        try {
          format = new Intl.DateTimeFormat(tag, { month: width, timeZone: 'UTC' });
        } catch {
          return;
        }
        for (var month = 0; month < 12; month++) {
          names.push({ month: month, name: fold(format.format(new Date(Date.UTC(2021, month, 15)))) });
        }
      });
    });
    return names;
  }

  function monthOf(word, names) {
    var folded = fold(word);
    if (folded.length < 3) return -1;
    var match = names.filter(function (entry) {
      return entry.name === folded || (entry.name.length > 3 && entry.name.indexOf(folded) === 0);
    })[0];
    return match ? match.month : -1;
  }

  function relativeDays(tags) {
    var words = [];
    tags.forEach(function (tag) {
      try {
        var format = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' });
        words.push({ days: 0, word: fold(format.format(0, 'day')) }, { days: -1, word: fold(format.format(-1, 'day')) });
      } catch {
        // An engine without relative times reads dates only.
      }
    });
    return words;
  }

  /** The calendar day a day header names, as `{ year, month, day }`, or null. */
  function dayOf(text, tags, zone) {
    var today = wall(zone, now);
    var folded = fold(text);
    var relative = relativeDays(tags).filter(function (entry) { return entry.word && folded.indexOf(entry.word) === 0; })[0];
    if (relative) {
      var then = new Date(Date.UTC(today.year, today.month, today.day) + relative.days * DAY_MS);
      return { year: then.getUTCFullYear(), month: then.getUTCMonth(), day: then.getUTCDate() };
    }
    var words = folded.split(' ');
    var dayAt = -1;
    var yearAt = -1;
    words.forEach(function (word, index) {
      if (dayAt < 0 && /^\d{1,2}$/.test(word) && Number(word) >= 1 && Number(word) <= 31) dayAt = index;
      else if (yearAt < 0 && /^\d{4}$/.test(word)) yearAt = index;
    });
    if (dayAt < 0) return null;
    var names = monthNames(tags);
    var month = -1;
    for (var after = dayAt + 1; after < words.length && month < 0; after++) month = monthOf(words[after], names);
    for (var before = dayAt - 1; before >= 0 && month < 0; before--) month = monthOf(words[before], names);
    if (month < 0) return null;
    var day = Number(words[dayAt]);
    var year = yearAt >= 0 ? Number(words[yearAt]) : today.year;
    // Without a year, the latest such day that isn't more than two days ahead of today.
    if (yearAt < 0 && Date.UTC(year, month, day) > Date.UTC(today.year, today.month, today.day) + 2 * DAY_MS) year -= 1;
    var check = new Date(Date.UTC(year, month, day));
    return check.getUTCMonth() === month ? { year: year, month: month, day: day } : null;
  }

  function timeOf(text) {
    var match = /(\d{1,2})\s*[:h.]\s*(\d{2})(?:\s*([ap])\.?\s*m\b\.?)?/i.exec(String(text || ''));
    if (!match) return null;
    var hour = Number(match[1]);
    var minute = Number(match[2]);
    var half = match[3] ? match[3].toLowerCase() : null;
    if (half === 'p' && hour < 12) hour += 12;
    if (half === 'a' && hour === 12) hour = 0;
    return hour < 24 && minute < 60 ? { hour: hour, minute: minute } : null;
  }

  function stageOfUpdate(text) {
    var folded = fold(text);
    var stages = (read.track || {}).updateStages || {};
    var found = null;
    Object.keys(stages).some(function (stage) {
      return list(stages[stage]).some(function (words) {
        var start = fold(words);
        if (start && (folded === start || folded.indexOf(start + ' ') === 0)) found = stage;
        return found !== null;
      });
    });
    return found;
  }

  function updates(state, zone) {
    var rule = (read.track || {}).updates || {};
    var tags = locales(state);
    var found = [];
    var seen = {};
    var dropped = 0;
    var day = null;
    all(doc, [rule.day, rule.row].filter(Boolean)).forEach(function (element) {
      if (select(element, rule.day, true) === null && matches(element, rule.day)) {
        day = dayOf(clean(element.textContent, 80), tags, zone);
        return;
      }
      if (!matches(element, rule.row) || select(element, rule.day, true) !== null) return;
      var text = first(element, rule.text, 200);
      if (!text) return;
      var time = timeOf(first(element, rule.time, 40));
      if (!day || !time || found.length >= MOST_UPDATES) {
        dropped += 1;
        return;
      }
      var update = { at: zoned(zone, day.year, day.month, day.day, time.hour, time.minute), text: text, place: first(element, rule.place, 120) };
      var key = update.at + '\n' + text;
      if (seen[key]) return;
      seen[key] = true;
      var stage = stageOfUpdate(text);
      if (stage) update.stage = stage;
      found.push(update);
    });
    return { updates: found, dropped: dropped };
  }

  function matches(element, entry) {
    try {
      return Boolean(entry) && element.matches(css(entry));
    } catch {
      return false;
    }
  }

  function trackPage() {
    var track = read.track || {};
    var state = pageState();
    var fields = track.fields || {};
    var params = (read.orders || {}).params || {};
    var zone = [state && field(state, fields.timeZone, 60), site.timeZone].filter(function (value) {
      return typeof value === 'string' && validZone(value);
    })[0] || 'UTC';
    var status = state ? codeOf(state, fields.code) : { code: null, stage: null };
    var history = updates(state, zone);
    var parcel = {
      order: (state && field(state, fields.order, 80)) || (here && param(here, params.order)),
      shipment: (state && field(state, fields.shipment, 80)) || (here && param(here, params.shipment)),
      index: (state && field(state, fields.index, 20)) || (here && param(here, params.index)),
      code: status.code,
      stage: status.stage,
      text: (state && field(state, fields.promise, 200)) || first(doc, track.promise, 200),
      number: numberOf(first(doc, track.number, 120)),
      carrier: carrierOf(first(doc, track.carrier, 120)),
      timeZone: zone,
      updates: history.updates,
      dropped: history.dropped,
    };
    return { page: 'track', understood: state !== null, parcel: parcel };
  }

  var answer;
  var path = pathOf(here);
  if (doc.querySelector('input[type="password"]') || list(paths.signIn).some(function (prefix) { return under(path, prefix); })) {
    answer = { page: 'signIn', understood: true };
  } else if (list(paths.checks).some(function (prefix) { return under(path, prefix); })) {
    answer = { page: 'check', understood: true };
  } else if (!here || !onSite(here.href)) {
    answer = { page: 'other', understood: false };
  } else if (under(path, paths.track)) {
    answer = trackPage();
  } else if (under(path, paths.orders)) {
    answer = ordersPage();
  } else {
    answer = { page: 'other', understood: false };
  }
  answer.schema = SCHEMA;
  answer.rules = rules.version || null;
  return answer;
})
