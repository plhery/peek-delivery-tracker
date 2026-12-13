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

  /**
   * The Track page of a package an overview link names (`read.orders.overview`: Amazon's phone page links a delivered
   * package to /your-orders/pop): the same order and shipment on the rules' Track path, in the link's language, and
   * the package's index from the link's own numbering (`index.param`, counted from `index.first`). Null for any other
   * link, or one that names no shipment.
   */
  function overviewTrack(target) {
    var overview = (read.orders || {}).overview || {};
    var params = (read.orders || {}).params || {};
    if (typeof paths.track !== 'string' || !list(overview.paths).some(function (prefix) { return under(pathOf(target), prefix); })) return null;
    var order = param(target, params.order);
    var shipment = param(target, params.shipment);
    if (!order || !shipment) return null;
    var query = [[list(params.order)[0], order], [list(params.shipment)[0], shipment]];
    var rule = overview.index || {};
    var number = rule.param ? param(target, rule.param) : null;
    var start = typeof rule.first === 'number' ? rule.first : 0;
    if (number && /^\d{1,3}$/.test(number) && Number(number) >= start && list(params.index)[0]) {
      query.push([list(params.index)[0], String(Number(number) - start)]);
    }
    var language = target.pathname.length - pathOf(target).length;
    var built = address(target.origin + target.pathname.slice(0, Math.max(language, 0)) + paths.track + '?'
      + query.map(function (pair) { return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(pair[1]); }).join('&'));
    return built ? onSite(built.href) : null;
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
   * The object a page's own inline script assigns to `name` (`window.rawData = {...}`), parsed as JSON: the reader
   * runs none of the page's scripts, it only reads this one's text. Null when no script assigns it an object.
   */
  function assigned(name) {
    if (typeof name !== 'string' || !name) return null;
    var found = null;
    select(doc, 'script:not([src])').some(function (script) {
      var text = script.textContent || '';
      for (var at = text.indexOf(name); at >= 0 && found === null; at = text.indexOf(name, at + name.length)) {
        if (at > 0 && /[\w$.]/.test(text.charAt(at - 1))) continue;
        var head = /^\s*=\s*/.exec(text.slice(at + name.length, at + name.length + 8));
        if (!head) continue;
        var start = at + name.length + head[0].length;
        if (text.charAt(start) !== '{') continue;
        var end = objectEnd(text, start);
        try {
          found = end > start ? JSON.parse(text.slice(start, end)) : null;
        } catch {
          found = null;
        }
        if (found === null || typeof found !== 'object' || Array.isArray(found)) found = null;
      }
      return found !== null;
    });
    return found;
  }

  /** Just past the brace that closes the JSON object opening at `start`, skipping strings; -1 when it never closes. */
  function objectEnd(text, start) {
    var depth = 0;
    var quoted = false;
    for (var index = start; index < text.length; index += 1) {
      var character = text.charAt(index);
      if (quoted) {
        if (character === '\\') index += 1;
        else if (character === '"') quoted = false;
      } else if (character === '"') {
        quoted = true;
      } else if (character === '{' || character === '[') {
        depth += 1;
      } else if (character === '}' || character === ']') {
        depth -= 1;
        if (depth === 0) return index + 1;
      }
    }
    return -1;
  }

  /** The values at a JSON path, where `*` steps into each item of an array: `orderList.*.goods.name`. */
  function each(value, jsonPath) {
    if (typeof jsonPath !== 'string' || !jsonPath) return [];
    var found = [value];
    jsonPath.split('.').forEach(function (key) {
      var next = [];
      found.forEach(function (item) {
        if (item === null || typeof item !== 'object') return;
        if (key === '*') {
          if (Array.isArray(item)) next = next.concat(item);
        } else if (Object.prototype.hasOwnProperty.call(item, key)) {
          next.push(item[key]);
        }
      });
      found = next;
    });
    return found.filter(function (item) { return item !== undefined && item !== null; });
  }

  /** The first value at a JSON path as text (a number as its digits), cut to `most`. */
  function textAt(value, jsonPath, most) {
    var picked = each(value, jsonPath)[0];
    return clean(typeof picked === 'number' ? String(picked) : picked, most);
  }

  /** The texts at a JSON path, once each, at most `most` of them. */
  function textsAt(value, jsonPath, most) {
    var found = [];
    each(value, jsonPath).forEach(function (item) {
      var text = clean(item, 200);
      if (text && found.indexOf(text) < 0 && found.length < most) found.push(text);
    });
    return found;
  }

  var ORDER_STAGES = ['ordered', 'preparing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

  /**
   * The orders a shop's orders page lists in its own JSON (`read.orders.state`), for a shop that builds the page from
   * it: each order's number (it must fit `orderPattern`), day, items and stage, and a package per shipped package with
   * its Track link, items and status line. A package `state.package.unshipped` marks (a shop's placeholder for what
   * the warehouse is still preparing) is none: an order with only those isn't shipped yet. Null without the JSON, so
   * the page is read from its elements.
   */
  function stateOrders(rule) {
    var state = assigned(rule.script);
    var listed = state ? each(state, rule.list)[0] : null;
    if (!Array.isArray(listed)) return null;
    var pattern;
    try {
      pattern = new RegExp('^(?:' + ((read.orders || {}).orderPattern || '$^') + ')$');
    } catch {
      return null;
    }
    var zone = [textAt(state, rule.timeZone, 60), site.timeZone].filter(function (value) {
      return typeof value === 'string' && validZone(value);
    })[0] || 'UTC';
    var box = rule.package || {};
    var stages = (rule.stage || {}).codes || {};
    var count = 0;
    var orders = [];
    listed.forEach(function (entry) {
      var order = textAt(entry, rule.order, 80);
      if (!order || !pattern.test(order) || orders.length >= MOST_PACKAGES) return;
      var placed = each(entry, rule.placed)[0];
      var day = null;
      if (typeof placed === 'number' && isFinite(placed) && placed > 0) {
        var clock = wall(zone, rule.placedUnit === 's' ? placed * 1000 : placed);
        day = clock.year + '-' + pad(clock.month + 1) + '-' + pad(clock.day);
      } else if (typeof placed === 'string') {
        var parsed = dayOf(clean(placed, 120) || '', locales(null), zone);
        day = parsed ? parsed.year + '-' + pad(parsed.month + 1) + '-' + pad(parsed.day) : null;
      }
      var code = textAt(entry, (rule.stage || {}).path, 40);
      var stage = code !== null && Object.prototype.hasOwnProperty.call(stages, code) && ORDER_STAGES.indexOf(stages[code]) >= 0
        ? stages[code] : null;
      var found = { order: order, placed: day, items: textsAt(entry, rule.items, MOST_ORDER_ITEMS), packages: [], nothing: false };
      if (stage) found.stage = stage;
      each(entry, rule.packages).forEach(function (shipped) {
        if (count >= MOST_PACKAGES || shipped === null || typeof shipped !== 'object') return;
        if (box.unshipped && each(shipped, box.unshipped)[0] === true) return;
        var named = onSite(textAt(shipped, box.track, 2000));
        if (!named || !under(pathOf(named), paths.track)) return;
        count += 1;
        var items = textsAt(shipped, box.items, MOST_PACKAGE_ITEMS);
        found.packages.push({
          order: order,
          shipment: textAt(shipped, box.shipment, 80),
          item: null,
          index: null,
          track: named.href,
          items: items.length ? items : found.items.slice(0, MOST_PACKAGE_ITEMS),
          status: textAt(shipped, box.status, 120),
        });
      });
      orders.push(found);
    });
    return orders;
  }

  /**
   * The orders on the page, each with its Track links' packages: an order card's number, day and items, and per package
   * the items and status line of the box its link sits in. An order with no Track link has no packages: not shipped
   * yet, or one with nothing to send (`nothing`). Without cards, the packages are grouped by the order their link names.
   */
  function ordersPage() {
    var rule = read.orders || {};
    var listed = rule.state ? stateOrders(rule.state) : null;
    if (listed) return { page: 'orders', understood: true, orders: listed, next: null };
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
      var named = onSite(link.getAttribute('href'));
      var target = named && (trackLink(named) ? named : overviewTrack(named));
      if (!target) return;
      var order = param(target, params.order);
      if (!order) return;
      var shipment = param(target, params.shipment);
      var item = param(named, params.item);
      var index = param(target, params.index);
      var key = [order, shipment || item || '', index || ''].join('/');
      var box = closest(link, rule.box);
      // A package with a link in each of its items' boxes (a tile per item): one package, with every item.
      if (seen[key]) {
        itemsOf(box || link, MOST_PACKAGE_ITEMS).forEach(function (name) {
          if (seen[key].items.indexOf(name) < 0 && seen[key].items.length < MOST_PACKAGE_ITEMS) seen[key].items.push(name);
        });
        return;
      }
      count += 1;
      var card = closest(link, rule.card);
      var at = card ? cards.indexOf(card) : -1;
      var entry = at >= 0 ? orders[at] : linkless[order];
      if (!entry) {
        entry = linkless[order] = { order: order, placed: null, items: [], packages: [] };
        orders.push(entry);
      }
      if (!entry.order) entry.order = order;
      seen[key] = {
        order: order,
        shipment: shipment,
        item: item,
        index: index,
        track: target.href,
        items: itemsOf(box || link, MOST_PACKAGE_ITEMS),
        status: first(box || card || link, rule.status, 120),
      };
      entry.packages.push(seen[key]);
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
    // No order on the page: an empty list (none in the period it shows) where the rules' `list` is there and no link
    // names an order; otherwise the shop changed its page.
    var empty = !orders.length && all(doc, rule.list).length > 0 && !select(doc, 'a[href]').some(function (link) {
      var target = onSite(link.getAttribute('href'));
      return target !== null && param(target, params.order) !== null;
    });
    return { page: 'orders', understood: orders.length > 0 || empty, orders: orders, next: next };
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
    var words = String(text || '').split(/[\s:\u00a0\uff1a]+/).map(function (word) { return word.toUpperCase(); });
    for (var index = words.length - 1; index >= 0; index--) {
      if (pattern.test(words[index])) return words[index];
    }
    return null;
  }

  /**
   * The carrier a Track page's header names: the shop itself when its name is a word of the header (its own delivery,
   * in any language), else the header without the words before the carrier the rules know (`carrierPrefixes`), else
   * what follows its colon, else the header as it is.
   */
  function carrierOf(text) {
    if (!text) return null;
    var shop = typeof rules.name === 'string' ? fold(rules.name) : '';
    if (shop) {
      try {
        var word = new RegExp('(?:^|[^\\p{Script=Latin}\\p{N}])' + shop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{Script=Latin}\\p{N}])', 'u');
        if (word.test(fold(text))) return clean(rules.name, 60);
      } catch {
        // An engine without Unicode classes reads the header by its words only.
      }
    }
    var name = null;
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
    if (name === null) {
      var parts = text.split(/[:\uff1a]/);
      name = parts.length > 1 && clean(parts[parts.length - 1], 60) ? parts[parts.length - 1] : text;
    }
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

  // Each script's zero, so a page's digits in any of them read as numbers: Arabic, Persian, Devanagari, Bengali,
  // Gurmukhi, Gujarati, Oriya, Tamil, Telugu, Kannada, Malayalam, Thai, Lao, Myanmar, Khmer and full-width.
  var ZEROS = [0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50, 0xed0, 0x1040, 0x17e0, 0xff10];

  function digits(text) {
    return String(text || '').replace(/\p{Nd}/gu, function (digit) {
      var code = digit.codePointAt(0);
      var zero = ZEROS.filter(function (start) { return code >= start && code < start + 10; })[0];
      return zero === undefined ? digit : String(code - zero);
    });
  }

  /** A text's numbers and words, in order: `{ number, size }` for digits, `{ word }` for letters, folded. */
  function tokens(text) {
    var found = [];
    var pattern = /(\d+)|([^\s\d.,;:!?()\-/\u060c\u200e\u200f\u3001\u3002\uff08\uff09\uff0c\uff1a]+)/g;
    var folded = fold(digits(text));
    var match;
    while ((match = pattern.exec(folded)) !== null) {
      found.push(match[1] ? { number: Number(match[1]), size: match[1].length } : { word: match[2] });
    }
    return found;
  }

  var forms = {};

  /**
   * How the page's languages write a day, from the engine's own calendar data (Intl), so no language is written here:
   * each month's names, standalone and beside a day (Polish "grudnia", Hebrew "בדצמבר"); the words after a number that
   * make it a year, month or day (Japanese 年 月 日, Korean 년 월 일); the order of a date in numbers; the separators
   * of a time and its words for before and after noon.
   */
  function formsOf(tags) {
    var tag = tags.join(',');
    if (forms[tag]) return forms[tag];
    var made = { months: [], marks: { year: [], month: [], day: [] }, order: null, am: [], pm: [], separators: ':h.' };
    var add = function (into, value) {
      if (value && into.indexOf(value) < 0) into.push(value);
    };
    var formats = {};
    var parts = function (locale, options, ms) {
      var key = locale + JSON.stringify(options);
      try {
        if (!formats[key]) {
          formats[key] = new Intl.DateTimeFormat(locale, Object.assign({ timeZone: 'UTC', calendar: 'gregory', numberingSystem: 'latn' }, options));
        }
        return formats[key].formatToParts(new Date(ms));
      } catch {
        return [];
      }
    };
    tags.forEach(function (locale) {
      for (var month = 0; month < 12; month++) {
        var ms = Date.UTC(2021, month, 15);
        [{ month: 'long' }, { month: 'short' }, { day: 'numeric', month: 'long' }, { day: 'numeric', month: 'short' }].forEach(function (options) {
          var date = parts(locale, options, ms);
          date.forEach(function (part, index) {
            var words = tokens(part.value);
            if (part.type !== 'month' || words.length !== 1 || !words[0].word) return;
            made.months.push({ month: month, name: words[0].word });
            // A word the language joins to the month (Hebrew ב, "in"): the name as a page writes it.
            var before = index > 0 && date[index - 1].type === 'literal' ? date[index - 1].value : '';
            var joined = /\S$/.test(before) ? tokens(before).pop() : null;
            if (joined && joined.word) made.months.push({ month: month, name: joined.word + words[0].word });
          });
        });
      }
      var date = parts(locale, { year: 'numeric', month: 'long', day: 'numeric' }, Date.UTC(2021, 11, 13));
      date.forEach(function (part, index) {
        if (!made.marks[part.type] || !/\d/.test(part.value)) return;
        var own = tokens(part.value).filter(function (token) { return token.word; })[0];
        var after = date[index + 1] && date[index + 1].type === 'literal' ? tokens(date[index + 1].value)[0] : null;
        add(made.marks[part.type], own ? own.word : after && after.word);
      });
      if (!made.order) {
        made.order = parts(locale, { year: 'numeric', month: 'numeric', day: 'numeric' }, Date.UTC(2021, 11, 13))
          .map(function (part) { return part.type; })
          .filter(function (type) { return type === 'year' || type === 'month' || type === 'day'; });
      }
      [[9, made.am], [15, made.pm]].forEach(function (half) {
        parts(locale, { hour: 'numeric', minute: 'numeric', hour12: true }, Date.UTC(2021, 11, 13, half[0], 30)).forEach(function (part) {
          if (part.type === 'dayPeriod') add(half[1], fold(part.value));
        });
      });
      var time = parts(locale, { hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }, Date.UTC(2021, 11, 13, 15, 30));
      time.forEach(function (part, index) {
        var value = part.value.trim();
        if (part.type === 'literal' && value.length === 1 && time[index - 1] && time[index - 1].type === 'hour') {
          if (made.separators.indexOf(value) < 0) made.separators += value;
        }
      });
    });
    forms[tag] = made;
    return made;
  }

  function monthOf(word, months) {
    if (!word || word.length < 2) return -1;
    var match = months.filter(function (entry) {
      return entry.name === word || (word.length >= 3 && entry.name.length > 3 && entry.name.indexOf(word) === 0);
    })[0];
    return match ? match.month : -1;
  }

  /** Whether `word` is one of `marks`, or starts with a mark of one character (Japanese 13日日曜日). */
  function marked(word, marks) {
    return Boolean(word) && marks.some(function (mark) {
      return word === mark || (Array.from(mark).length === 1 && word.indexOf(mark) === 0);
    });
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

  /**
   * The calendar day a day header names, as `{ year, month, day }`, or null: today or yesterday in the page's words; a
   * day's number with a month's name; numbers each followed by its mark (2026年12月13日); or a date in numbers in the
   * order the page's language writes them.
   */
  function dayOf(text, tags, zone) {
    var today = wall(zone, now);
    var folded = fold(text);
    var relative = relativeDays(tags).filter(function (entry) { return entry.word && folded.indexOf(entry.word) === 0; })[0];
    if (relative) {
      var then = new Date(Date.UTC(today.year, today.month, today.day) + relative.days * DAY_MS);
      return { year: then.getUTCFullYear(), month: then.getUTCMonth(), day: then.getUTCDate() };
    }
    var form = formsOf(tags);
    var words = tokens(text);
    var year = -1;
    var month = -1;
    var day = -1;
    var dayAt = -1;
    words.forEach(function (token, index) {
      var next = words[index + 1] && words[index + 1].word;
      if (token.number === undefined || !next) return;
      if (year < 0 && token.size === 4 && marked(next, form.marks.year)) year = token.number;
      else if (month < 0 && token.size <= 2 && token.number >= 1 && token.number <= 12 && marked(next, form.marks.month)) month = token.number - 1;
      else if (day < 0 && token.size <= 2 && token.number >= 1 && token.number <= 31 && marked(next, form.marks.day)) {
        day = token.number;
        dayAt = index;
      }
    });
    if (dayAt < 0) {
      words.some(function (token, index) {
        if (token.number === undefined || token.size > 2 || token.number < 1 || token.number > 31) return false;
        if (month >= 0 && words[index + 1] && marked(words[index + 1].word, form.marks.month)) return false;
        dayAt = index;
        day = token.number;
        return true;
      });
    }
    if (month < 0 && dayAt >= 0) {
      for (var after = dayAt + 1; after < words.length && month < 0; after++) month = monthOf(words[after].word, form.months);
      for (var before = dayAt - 1; before >= 0 && month < 0; before--) month = monthOf(words[before].word, form.months);
    }
    if (month < 0) {
      var numeric = numericDay(digits(text), form.order);
      if (!numeric) return null;
      year = numeric.year;
      month = numeric.month;
      day = numeric.day;
    }
    if (day < 1) return null;
    if (year < 0) {
      words.some(function (token) {
        if (token.number !== undefined && token.size === 4) year = token.number;
        return year >= 0;
      });
    }
    var known = year >= 0;
    if (!known) year = today.year;
    // Without a year, the latest such day that isn't more than two days ahead of today.
    if (!known && Date.UTC(year, month, day) > Date.UTC(today.year, today.month, today.day) + 2 * DAY_MS) year -= 1;
    var check = new Date(Date.UTC(year, month, day));
    return check.getUTCMonth() === month && check.getUTCDate() === day ? { year: year, month: month, day: day } : null;
  }

  /** A date written in numbers (13/12/2026, 2026-12-13, 12/13), in the order `order` gives; -1 for a missing year. */
  function numericDay(text, order) {
    var match = /(\d{1,4})\s*([/.\-])\s*(\d{1,2})(?:\s*\2\s*(\d{1,4}))?/.exec(text);
    if (!match || !order || order.length !== 3) return null;
    var values = [match[1], match[3], match[4]].filter(Boolean);
    // A year first is the international order (2026-12-13), whatever the language's own.
    var fields = values[0].length === 4 ? ['year', 'month', 'day']
      : values.length === 3 ? order : order.filter(function (type) { return type !== 'year'; });
    var found = { year: -1, month: -1, day: -1 };
    fields.forEach(function (type, index) {
      var value = values[index];
      if (type === 'year') found.year = value.length === 4 ? Number(value) : value.length === 2 ? 2000 + Number(value) : -2;
      else if (value.length <= 2) found[type] = type === 'month' ? Number(value) - 1 : Number(value);
    });
    return found.year !== -2 && found.month >= 0 && found.month <= 11 && found.day >= 1 ? found : null;
  }

  /** The time a text gives, before or after noon in the page's words when it says so. */
  function timeOf(text, tags) {
    var form = formsOf(tags);
    var plain = digits(text);
    var separators = form.separators.replace(/[\]\\^-]/g, '\\$&');
    var match = new RegExp('(\\d{1,2})\\s*[' + separators + ']\\s*(\\d{2})(?!\\d)').exec(plain);
    if (!match) return null;
    var hour = Number(match[1]);
    var minute = Number(match[2]);
    var rest = ' ' + fold(plain.slice(0, match.index) + ' ' + plain.slice(match.index + match[0].length)) + ' ';
    var says = function (words) {
      return words.some(function (word) { return word && rest.indexOf(' ' + word + ' ') >= 0; });
    };
    if (hour <= 12 && says(form.pm) && !says(form.am)) {
      if (hour < 12) hour += 12;
    } else if (hour <= 12 && says(form.am) && hour === 12) {
      hour = 0;
    }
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
      var time = timeOf(first(element, rule.time, 40), tags);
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
    // The page's own state says the parcel was delivered or is out for delivery: its newest update is that step, in
    // whatever language its words are.
    var newest = history.updates.reduce(function (latest, update) {
      return !latest || Date.parse(update.at) > Date.parse(latest.at) ? update : latest;
    }, null);
    if (newest && !newest.stage && (status.stage === 'delivered' || status.stage === 'out_for_delivery')) newest.stage = status.stage;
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
