/*
 * Peek's shop reader. The apps run it in the web view a reader signed in to their shop with, on the pages the shop's
 * rules name (shared/shop-import/<shop>.json: `paths` and `read`), and get back what the page shows: on the orders
 * page, its packages and their Track links; on a Track page, that package's number, carrier, status and updates. The
 * rules are data (selectors, query parameter names, JSON paths, regular expressions and words); this file is the only
 * code, and it ships inside the apps. It never reads a form field, and reads nothing on a page with a password field.
 *
 * Called as `(<this file>)(document, location.href, rules, site, Date.now(), options)`. It uses nothing from the
 * page's scripts, so the same file runs in the iPhone app's content world, Android's WebView and the tests' jsdom.
 *
 * An answer that didn't understand its page carries the page's `census`: what the page is made of, in counts and
 * shapes, without its words. `{ sample: true }` in `options`, for a reader who chose to send the page, masks the page
 * in place (every word and number turns into its shape, pictures turn grey) and answers its layout as `sample`, or
 * `sample: null` on a page with a password field, a check or a page off the site. `{ share: true }` on a Track page
 * asks the shop for the parcel's share link, as its Share button does, where the rules say how (`read.track.share`):
 * `share` says whether it asked, and the shop's answer comes into `window.peekShare`. A shop whose rules say nothing of
 * it answers no `share`.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- the apps evaluate this file as an expression.
(function peekShopReader(doc, url, rules, siteName, now, options) {
  'use strict';

  var SCHEMA = 1;
  var MOST_PACKAGES = 40;
  var MOST_ORDER_ITEMS = 20;
  var MOST_PACKAGE_ITEMS = 10;
  var MOST_UPDATES = 50;
  var DAY_MS = 24 * 60 * 60 * 1000;
  var MOST_CENSUS_SELECTORS = 120;
  var MOST_CENSUS_LINKS = 40;
  var MOST_SAMPLE = 800000;
  var MOST_API_TRIES = 3;

  rules = rules || {};
  options = options || {};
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
   * package to /your-orders/pop, AliExpress each order to its details): the same order and shipment on the rules' Track
   * path, in the link's language, and the package's index from the link's own numbering (`index.param`, counted from
   * `index.first`). Null for any other link, or one that names no shipment where the rules name a shipment parameter: a
   * shop without one (AliExpress) tracks the whole order on one page.
   */
  function overviewTrack(target) {
    var overview = (read.orders || {}).overview || {};
    var params = (read.orders || {}).params || {};
    if (typeof paths.track !== 'string' || !list(overview.paths).some(function (prefix) { return under(pathOf(target), prefix); })) return null;
    var order = param(target, params.order);
    var shipment = param(target, params.shipment);
    if (!order || (list(params.shipment).length && !shipment)) return null;
    var query = [[list(params.order)[0], order]];
    if (shipment) query.push([list(params.shipment)[0], shipment]);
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

  /**
   * The order number a card shows, found by the rules' pattern in the card's own link (an AliExpress card is one), its
   * text and its links: what the pattern's first group matched, where it has one (`orderId=(\d+)`), else the whole match.
   */
  function orderNumberOf(card) {
    var pattern;
    try {
      pattern = new RegExp((read.orders || {}).orderPattern || '$^');
    } catch {
      return null;
    }
    var texts = [card.getAttribute('href'), card.textContent].concat(select(card, 'a[href]').map(function (link) {
      return link.getAttribute('href');
    }));
    var found = null;
    texts.some(function (text) {
      var match = text ? pattern.exec(String(text)) : null;
      found = match ? match[1] || match[0] : null;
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

  /**
   * The values at a JSON path, where `*` steps into each item of an array (`orderList.*.goods.name`) and `-1` into its
   * last; at a list of paths, each one's in turn.
   */
  function each(value, jsonPath) {
    if (Array.isArray(jsonPath)) {
      return jsonPath.reduce(function (found, one) { return found.concat(each(value, one)); }, []);
    }
    if (typeof jsonPath !== 'string' || !jsonPath) return [];
    var found = [value];
    jsonPath.split('.').forEach(function (key) {
      var next = [];
      found.forEach(function (item) {
        if (item === null || typeof item !== 'object') return;
        if (key === '*') {
          if (Array.isArray(item)) next = next.concat(item);
        } else if (key === '-1') {
          if (Array.isArray(item) && item.length) next.push(item[item.length - 1]);
        } else if (Object.prototype.hasOwnProperty.call(item, key)) {
          next.push(item[key]);
        }
      });
      found = next;
    });
    return found.filter(function (item) { return item !== undefined && item !== null; });
  }

  /**
   * The first value at a JSON path as text (a number as its digits), cut to `most`; at `{ path, param }`, the query
   * parameter of the address at the path (an order's number in its link, which a JSON number would round).
   */
  function textAt(value, jsonPath, most) {
    if (jsonPath && typeof jsonPath === 'object' && !Array.isArray(jsonPath)) {
      var link = textAt(value, jsonPath.path, 2000);
      var named = link ? address(link) : null;
      var part = named ? param(named, jsonPath.param) : null;
      return part ? clean(part, most) : null;
    }
    var picked = each(value, jsonPath)[0];
    return clean(typeof picked === 'number' ? String(picked) : picked, most);
  }

  /** The first value at a JSON path as a code: text, a number's digits or `true` and `false`. */
  function codeAt(value, jsonPath) {
    var picked = each(value, jsonPath)[0];
    return clean(typeof picked === 'number' || typeof picked === 'boolean' ? String(picked) : picked, 40);
  }

  /** The stage `rule` (`{ path, codes }`) gives the code at its path, where it is one of `stages`. */
  function stageAt(value, rule, stages) {
    var codes = (rule || {}).codes || {};
    var code = rule ? codeAt(value, rule.path) : null;
    return code !== null && Object.prototype.hasOwnProperty.call(codes, code) && stages.indexOf(codes[code]) >= 0 ? codes[code] : null;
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
  /** A package's stages, as a Track page's codes give them. */
  var PARCEL_STAGES = ['pending', 'registered', 'accepted', 'in_transit', 'out_for_delivery', 'delivered', 'customs',
    'failed_attempt', 'ready_for_pickup', 'returned', 'exception'];

  /**
   * The stage whose words (`table`, words by stage) a text starts with, in any case and without accents, or null: how a
   * shop's own words say where an order or a package is.
   */
  function stageByWords(text, table) {
    var folded = fold(text);
    var found = null;
    if (!folded || !table || typeof table !== 'object') return null;
    Object.keys(table).some(function (stage) {
      return list(table[stage]).some(function (words) {
        var start = fold(words);
        if (start && (folded === start || folded.indexOf(start + ' ') === 0)) found = stage;
        return found !== null;
      });
    });
    return found;
  }

  /** The stage a status line says in the words of the rules' `stages`, or null. */
  function wordsStage(text) {
    var stage = stageByWords(text, (read.orders || {}).stages);
    return ORDER_STAGES.indexOf(stage) >= 0 ? stage : null;
  }

  /** The stage an order card's status line says in the words of the rules' `stages`, or null. */
  function cardStage(card) {
    return wordsStage(first(card, (read.orders || {}).status, 120));
  }

  /**
   * The orders a shop's orders page lists in its own JSON (`read.orders.state`), for a shop that builds the page from
   * it: each order's number (it must fit `orderPattern`), day, items and stage, and a package per shipped package (from
   * each of the `packages` paths) with its Track link, items and status line. Where the JSON gives a package's tracking
   * number (it must fit the Track page's `numberPattern`), carrier and stage, the package carries them, and needs no Track
   * link: the apps then open no Track page for it. A package listed twice (by its `shipment`, else its number) is one,
   * with the items of both. The order's `carrier` is its only package's, where that names none, and a delivered order's
   * packages are delivered. A package `state.package.unshipped` marks (a shop's placeholder for what the warehouse is
   * still preparing) is none: an order with only those isn't shipped yet. Null without the JSON, so the page is read
   * from its elements.
   *
   * `given` is the JSON where it doesn't come from the page's script: an API's answer (`apiOrders`). An order's `stage`
   * may be `{ path, words: true }`, its status line in the words of the rules' `stages`; a package without a status line
   * has the order's (`status`); a Track link elsewhere on the site that an overview link would name (`overview.paths`)
   * goes to the Track page it names; and a cancelled order without a package has nothing to send.
   */
  function stateOrders(rule, given) {
    var state = given !== undefined ? given : assigned(rule.script);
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
    var count = 0;
    var orders = [];
    listed.forEach(function (entry) {
      var order = textAt(entry, rule.order, 80);
      if (!order || !pattern.test(order) || orders.length >= MOST_PACKAGES) return;
      var placed = each(entry, rule.placed)[0];
      if (typeof placed === 'string' && /^\d{9,13}$/.test(placed)) placed = Number(placed);
      var day = null;
      if (typeof placed === 'number' && isFinite(placed) && placed > 0) {
        var clock = wall(zone, rule.placedUnit === 's' ? placed * 1000 : placed);
        day = clock.year + '-' + pad(clock.month + 1) + '-' + pad(clock.day);
      } else if (typeof placed === 'string') {
        var parsed = dayOf(clean(placed, 120) || '', locales(null), zone);
        day = parsed ? parsed.year + '-' + pad(parsed.month + 1) + '-' + pad(parsed.day) : null;
      }
      var stage = rule.stage && rule.stage.words === true ? wordsStage(textAt(entry, rule.stage.path, 120))
        : stageAt(entry, rule.stage, ORDER_STAGES);
      var found = { order: order, placed: day, items: textsAt(entry, rule.items, MOST_ORDER_ITEMS), packages: [], nothing: false };
      if (stage) found.stage = stage;
      var seen = {};
      each(entry, rule.packages).forEach(function (shipped) {
        if (shipped === null || typeof shipped !== 'object') return;
        if (box.unshipped && each(shipped, box.unshipped)[0] === true) return;
        var named = onSite(textAt(shipped, box.track, 2000));
        var overview = named && !under(pathOf(named), paths.track) ? overviewTrack(named) : null;
        var track = named && under(pathOf(named), paths.track) ? named.href : overview ? overview.href : null;
        var number = null;
        each(shipped, box.number).some(function (value) {
          number = numberOf(typeof value === 'number' ? String(value) : clean(value, 120));
          return number !== null;
        });
        var shipment = textAt(shipped, box.shipment, 80);
        var items = textsAt(shipped, box.items, MOST_PACKAGE_ITEMS);
        var said = { track: track, number: number, carrier: textAt(shipped, box.carrier, 60), stage: stageAt(shipped, box.stage, PARCEL_STAGES) };
        var key = shipment || number;
        var known = key ? seen[key] : null;
        if (!known && !track && !number) return;
        if (!known) {
          if (count >= MOST_PACKAGES) return;
          count += 1;
          known = { order: order, shipment: shipment, item: null, index: null, track: null, items: [], status: textAt(shipped, box.status, 120) || textAt(entry, rule.status, 120) };
          if (key) seen[key] = known;
          found.packages.push(known);
        }
        items.forEach(function (name) {
          if (known.items.indexOf(name) < 0 && known.items.length < MOST_PACKAGE_ITEMS) known.items.push(name);
        });
        Object.keys(said).forEach(function (name) {
          if (said[name] && !known[name]) known[name] = said[name];
        });
      });
      var orderCarrier = found.packages.length === 1 ? textAt(entry, rule.carrier, 60) : null;
      found.packages.forEach(function (made) {
        if (!made.items.length) made.items = found.items.slice(0, MOST_PACKAGE_ITEMS);
        if (!made.carrier && orderCarrier) made.carrier = orderCarrier;
        if (!made.stage && stage === 'delivered') made.stage = 'delivered';
      });
      found.nothing = !found.packages.length && stage === 'cancelled';
      orders.push(found);
    });
    return orders;
  }

  /** Whether `key` is `object`'s own, not its prototype's. */
  function own(object, key) {
    return object !== null && typeof object === 'object' && Object.prototype.hasOwnProperty.call(object, key);
  }

  /**
   * An API's address, where it is https on one of the site's hosts or under the domain of one (`acs.aliexpress.com`
   * beside `www.aliexpress.com`), else null.
   */
  function apiAddress(value) {
    var target = address(value);
    if (!target || target.protocol !== 'https:') return null;
    var host = target.hostname.toLowerCase();
    return hosts.some(function (site) {
      var labels = site.split('.');
      var parent = labels.length > 2 ? labels.slice(1).join('.') : site;
      return host === site || host === parent || host.slice(-parent.length - 1) === '.' + parent;
    }) ? target : null;
  }

  /**
   * The orders a shop's orders page asks its own API for once it has loaded, and never writes into the page
   * (`read.orders.api`, AliExpress's phone page): the reader asks the same API the page does, signed as the page signs
   * it (`protocol`, `mtop` alone), and reads the orders in its answer (`groupedOrders`). The answer comes after the read
   * that asked, which answers null, the page not understood yet: the apps read an orders page again until it is
   * (ShopRead), and a later read finds the answer in `peekOrders` on the reader's window. An expired or missing token
   * is asked again with the one its refusal set, as is a request that failed or timed out, `MOST_API_TRIES` times in
   * all; any other refusal stays, and the page is read from its elements. Null without the rules or the answer.
   */
  function apiOrders(api) {
    var view = doc.defaultView;
    if (!view || !view.XMLHttpRequest || !here || api.protocol !== 'mtop' || !apiAddress(api.url)) return null;
    var held = view.peekOrders;
    if (held && held.done === true && held.answer) return groupedOrders(api, held.answer);
    var tries = held && typeof held.tries === 'number' ? held.tries : 0;
    if (held && (held.done === false || held.refused === true)) return null;
    if (tries >= MOST_API_TRIES) return null;
    mtopRequest(api, view, tries);
    return null;
  }

  /**
   * Asks an mtop API (Alibaba's, which AliExpress's pages use) as the page's own requests do: a POST of `data=` the
   * rules' `data` as JSON, signed with the MD5 of the token in the rules' `token` cookie (before its `_`), the time,
   * the `appKey` and that JSON, with the site's cookies. Its answer lands in `peekOrders` on the reader's window:
   * `{ done: true, answer }`, the answer's `data` where its `ret` says it succeeded.
   */
  function mtopRequest(api, view, tries) {
    var name = String(api.token || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var cookie = name ? new RegExp('(?:^|;\\s*)' + name + '=([^;]*)').exec(doc.cookie || '') : null;
    var token = '';
    try {
      token = cookie ? decodeURIComponent(cookie[1]).split('_')[0] : '';
    } catch {
      token = '';
    }
    var time = String(Math.round(now));
    var data = JSON.stringify(api.data && typeof api.data === 'object' ? api.data : {});
    var query = {
      appKey: String(api.appKey || ''), t: time, sign: md5Hex(token + '&' + time + '&' + String(api.appKey || '') + '&' + data),
      api: String(api.api || ''), v: String(api.version || ''), type: 'originaljson', dataType: 'json',
    };
    Object.keys(api.query || {}).forEach(function (key) {
      if (typeof api.query[key] === 'string' && !own(query, key)) query[key] = api.query[key];
    });
    var target = apiAddress(api.url);
    Object.keys(query).forEach(function (key) { target.searchParams.set(key, query[key]); });
    var request = new view.XMLHttpRequest();
    var again = function () { view.peekOrders = { done: true, tries: tries + 1 }; };
    view.peekOrders = { done: false, tries: tries };
    request.open('POST', target.href);
    request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    request.withCredentials = true;
    request.timeout = 8000;
    request.onload = function () {
      var answer = null;
      try {
        answer = JSON.parse(request.responseText);
      } catch {
        answer = null;
      }
      var said = String(list(answer && answer.ret)[0] || '');
      if (said.indexOf('SUCCESS') === 0 && answer.data && typeof answer.data === 'object') {
        view.peekOrders = { done: true, tries: tries + 1, answer: answer.data };
      } else if (said.indexOf('FAIL_SYS_TOKEN') === 0) {
        again();
      } else {
        view.peekOrders = { done: true, tries: tries + 1, refused: true };
      }
    };
    request.onerror = again;
    request.ontimeout = again;
    request.send('data=' + encodeURIComponent(data));
  }

  /**
   * The orders in an mtop page's answer, read by the rules' `orders` (state rules, as `stateOrders` reads them): each
   * the fields of the components under one of its `container` components, by component name, in the page's order
   * (`{ "app_oml_order_item_std": [fields, ...], ... }`), walking the answer's `structure` (each component's children,
   * by key) from its `root` through its `components` (by key). Without a container, understood only where one of the
   * `empty` components says the list is empty. Null for an answer not built so.
   */
  function groupedOrders(api, answer) {
    var components = each(answer, api.components)[0];
    var structure = each(answer, api.structure)[0];
    var root = textAt(answer, api.root, 200);
    if (!components || typeof components !== 'object' || !structure || typeof structure !== 'object' || !root) return null;
    var groups = [];
    var names = {};
    var seen = {};
    var visit = function (key, group, depth) {
      if (depth > 40 || own(seen, key)) return;
      seen[key] = true;
      var part = own(components, key) ? components[key] : null;
      var name = part && typeof part.compName === 'string' ? part.compName : null;
      if (name) names[name] = true;
      if (name && name === api.container) {
        group = {};
        if (groups.length < MOST_PACKAGES) groups.push(group);
      } else if (group && name && part.fields && typeof part.fields === 'object') {
        if (!own(group, name)) group[name] = [];
        group[name].push(part.fields);
      }
      list(own(structure, key) ? structure[key] : null).forEach(function (child) {
        if (typeof child === 'string') visit(child, group, depth + 1);
      });
    };
    visit(root, null, 0);
    if (!groups.length && !list(api.empty).some(function (name) { return own(names, name); })) return null;
    var rule = {};
    Object.keys(api.orders || {}).forEach(function (key) { rule[key] = api.orders[key]; });
    rule.list = 'orders';
    return stateOrders(rule, { orders: groups });
  }

  /**
   * The MD5 digest of a text's UTF-8 bytes, in hex: a shop API's request signature (`read.orders.api`, AliExpress's
   * mtop). The functions are blueimp-md5 2.19.0's (https://github.com/blueimp/JavaScript-MD5, MIT, Copyright 2011
   * Sebastian Tschan; based on Paul Johnston's BSD-licensed RFC 1321 implementation), as published, without their
   * comments, its HMAC and its module wrapper: the web views have no MD5 of their own (Web Crypto has none).
   */
  var md5Hex = (function () {
    /*
     * JavaScript MD5
     * https://github.com/blueimp/JavaScript-MD5
     *
     * Copyright 2011, Sebastian Tschan
     * https://blueimp.net
     *
     * Licensed under the MIT license:
     * https://opensource.org/licenses/MIT
     *
     * Based on
     * A JavaScript implementation of the RSA Data Security, Inc. MD5 Message
     * Digest Algorithm, as defined in RFC 1321.
     * Version 2.2 Copyright (C) Paul Johnston 1999 - 2009
     * Other contributors: Greg Holt, Andrew Kepert, Ydnar, Lostinet
     * Distributed under the BSD License
     * See http://pajhome.org.uk/crypt/md5 for more info.
     *
     * MIT License
     *
     * Copyright © 2011 Sebastian Tschan, https://blueimp.net
     *
     * Permission is hereby granted, free of charge, to any person obtaining a copy of
     * this software and associated documentation files (the "Software"), to deal in
     * the Software without restriction, including without limitation the rights to
     * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
     * the Software, and to permit persons to whom the Software is furnished to do so,
     * subject to the following conditions:
     *
     * The above copyright notice and this permission notice shall be included in all
     * copies or substantial portions of the Software.
     *
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
     * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
     * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
     * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
     * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
     */
    function safeAdd(x, y) {
      var lsw = (x & 0xffff) + (y & 0xffff)
      var msw = (x >> 16) + (y >> 16) + (lsw >> 16)
      return (msw << 16) | (lsw & 0xffff)
    }

    function bitRotateLeft(num, cnt) {
      return (num << cnt) | (num >>> (32 - cnt))
    }

    function md5cmn(q, a, b, x, s, t) {
      return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b)
    }
    function md5ff(a, b, c, d, x, s, t) {
      return md5cmn((b & c) | (~b & d), a, b, x, s, t)
    }
    function md5gg(a, b, c, d, x, s, t) {
      return md5cmn((b & d) | (c & ~d), a, b, x, s, t)
    }
    function md5hh(a, b, c, d, x, s, t) {
      return md5cmn(b ^ c ^ d, a, b, x, s, t)
    }
    function md5ii(a, b, c, d, x, s, t) {
      return md5cmn(c ^ (b | ~d), a, b, x, s, t)
    }

    function binlMD5(x, len) {
      /* append padding */
      x[len >> 5] |= 0x80 << len % 32
      x[(((len + 64) >>> 9) << 4) + 14] = len

      var i
      var olda
      var oldb
      var oldc
      var oldd
      var a = 1732584193
      var b = -271733879
      var c = -1732584194
      var d = 271733878

      for (i = 0; i < x.length; i += 16) {
        olda = a
        oldb = b
        oldc = c
        oldd = d

        a = md5ff(a, b, c, d, x[i], 7, -680876936)
        d = md5ff(d, a, b, c, x[i + 1], 12, -389564586)
        c = md5ff(c, d, a, b, x[i + 2], 17, 606105819)
        b = md5ff(b, c, d, a, x[i + 3], 22, -1044525330)
        a = md5ff(a, b, c, d, x[i + 4], 7, -176418897)
        d = md5ff(d, a, b, c, x[i + 5], 12, 1200080426)
        c = md5ff(c, d, a, b, x[i + 6], 17, -1473231341)
        b = md5ff(b, c, d, a, x[i + 7], 22, -45705983)
        a = md5ff(a, b, c, d, x[i + 8], 7, 1770035416)
        d = md5ff(d, a, b, c, x[i + 9], 12, -1958414417)
        c = md5ff(c, d, a, b, x[i + 10], 17, -42063)
        b = md5ff(b, c, d, a, x[i + 11], 22, -1990404162)
        a = md5ff(a, b, c, d, x[i + 12], 7, 1804603682)
        d = md5ff(d, a, b, c, x[i + 13], 12, -40341101)
        c = md5ff(c, d, a, b, x[i + 14], 17, -1502002290)
        b = md5ff(b, c, d, a, x[i + 15], 22, 1236535329)

        a = md5gg(a, b, c, d, x[i + 1], 5, -165796510)
        d = md5gg(d, a, b, c, x[i + 6], 9, -1069501632)
        c = md5gg(c, d, a, b, x[i + 11], 14, 643717713)
        b = md5gg(b, c, d, a, x[i], 20, -373897302)
        a = md5gg(a, b, c, d, x[i + 5], 5, -701558691)
        d = md5gg(d, a, b, c, x[i + 10], 9, 38016083)
        c = md5gg(c, d, a, b, x[i + 15], 14, -660478335)
        b = md5gg(b, c, d, a, x[i + 4], 20, -405537848)
        a = md5gg(a, b, c, d, x[i + 9], 5, 568446438)
        d = md5gg(d, a, b, c, x[i + 14], 9, -1019803690)
        c = md5gg(c, d, a, b, x[i + 3], 14, -187363961)
        b = md5gg(b, c, d, a, x[i + 8], 20, 1163531501)
        a = md5gg(a, b, c, d, x[i + 13], 5, -1444681467)
        d = md5gg(d, a, b, c, x[i + 2], 9, -51403784)
        c = md5gg(c, d, a, b, x[i + 7], 14, 1735328473)
        b = md5gg(b, c, d, a, x[i + 12], 20, -1926607734)

        a = md5hh(a, b, c, d, x[i + 5], 4, -378558)
        d = md5hh(d, a, b, c, x[i + 8], 11, -2022574463)
        c = md5hh(c, d, a, b, x[i + 11], 16, 1839030562)
        b = md5hh(b, c, d, a, x[i + 14], 23, -35309556)
        a = md5hh(a, b, c, d, x[i + 1], 4, -1530992060)
        d = md5hh(d, a, b, c, x[i + 4], 11, 1272893353)
        c = md5hh(c, d, a, b, x[i + 7], 16, -155497632)
        b = md5hh(b, c, d, a, x[i + 10], 23, -1094730640)
        a = md5hh(a, b, c, d, x[i + 13], 4, 681279174)
        d = md5hh(d, a, b, c, x[i], 11, -358537222)
        c = md5hh(c, d, a, b, x[i + 3], 16, -722521979)
        b = md5hh(b, c, d, a, x[i + 6], 23, 76029189)
        a = md5hh(a, b, c, d, x[i + 9], 4, -640364487)
        d = md5hh(d, a, b, c, x[i + 12], 11, -421815835)
        c = md5hh(c, d, a, b, x[i + 15], 16, 530742520)
        b = md5hh(b, c, d, a, x[i + 2], 23, -995338651)

        a = md5ii(a, b, c, d, x[i], 6, -198630844)
        d = md5ii(d, a, b, c, x[i + 7], 10, 1126891415)
        c = md5ii(c, d, a, b, x[i + 14], 15, -1416354905)
        b = md5ii(b, c, d, a, x[i + 5], 21, -57434055)
        a = md5ii(a, b, c, d, x[i + 12], 6, 1700485571)
        d = md5ii(d, a, b, c, x[i + 3], 10, -1894986606)
        c = md5ii(c, d, a, b, x[i + 10], 15, -1051523)
        b = md5ii(b, c, d, a, x[i + 1], 21, -2054922799)
        a = md5ii(a, b, c, d, x[i + 8], 6, 1873313359)
        d = md5ii(d, a, b, c, x[i + 15], 10, -30611744)
        c = md5ii(c, d, a, b, x[i + 6], 15, -1560198380)
        b = md5ii(b, c, d, a, x[i + 13], 21, 1309151649)
        a = md5ii(a, b, c, d, x[i + 4], 6, -145523070)
        d = md5ii(d, a, b, c, x[i + 11], 10, -1120210379)
        c = md5ii(c, d, a, b, x[i + 2], 15, 718787259)
        b = md5ii(b, c, d, a, x[i + 9], 21, -343485551)

        a = safeAdd(a, olda)
        b = safeAdd(b, oldb)
        c = safeAdd(c, oldc)
        d = safeAdd(d, oldd)
      }
      return [a, b, c, d]
    }

    function binl2rstr(input) {
      var i
      var output = ''
      var length32 = input.length * 32
      for (i = 0; i < length32; i += 8) {
        output += String.fromCharCode((input[i >> 5] >>> i % 32) & 0xff)
      }
      return output
    }

    function rstr2binl(input) {
      var i
      var output = []
      output[(input.length >> 2) - 1] = undefined
      for (i = 0; i < output.length; i += 1) {
        output[i] = 0
      }
      var length8 = input.length * 8
      for (i = 0; i < length8; i += 8) {
        output[i >> 5] |= (input.charCodeAt(i / 8) & 0xff) << i % 32
      }
      return output
    }

    function rstrMD5(s) {
      return binl2rstr(binlMD5(rstr2binl(s), s.length * 8))
    }

    function rstr2hex(input) {
      var hexTab = '0123456789abcdef'
      var output = ''
      var x
      var i
      for (i = 0; i < input.length; i += 1) {
        x = input.charCodeAt(i)
        output += hexTab.charAt((x >>> 4) & 0x0f) + hexTab.charAt(x & 0x0f)
      }
      return output
    }

    function str2rstrUTF8(input) {
      return unescape(encodeURIComponent(input))
    }

    function rawMD5(s) {
      return rstrMD5(str2rstrUTF8(s))
    }
    function hexMD5(s) {
      return rstr2hex(rawMD5(s))
    }

    return hexMD5;
  })();

  /**
   * The orders on the page, each with its Track links' packages: an order card's number, day, items and stage (its
   * status line in the words of the rules' `stages`), and per package the items and status line of the box its link sits
   * in. An order with no Track link has no packages: not shipped yet, or one with nothing to send (`nothing`), which a
   * cancelled one is too: its links are left, as a shop's page for an order that won't ship tracks nothing (AliExpress
   * shows an expired order's as an error). Without cards, the packages are grouped by the order their link names.
   */
  function ordersPage() {
    var rule = read.orders || {};
    var fetched = rule.api ? apiOrders(rule.api) : null;
    if (fetched) return { page: 'orders', understood: true, orders: fetched, next: null };
    var listed = rule.state ? stateOrders(rule.state) : null;
    if (listed) return { page: 'orders', understood: true, orders: listed, next: null };
    var params = rule.params || {};
    var cards = all(doc, rule.card);
    var orders = cards.map(function (card) {
      var found = { order: orderNumberOf(card), placed: placedOf(card), items: itemsOf(card, MOST_ORDER_ITEMS), packages: [] };
      var stage = cardStage(card);
      if (stage) found.stage = stage;
      return found;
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
      var card = closest(link, rule.card);
      var at = card ? cards.indexOf(card) : -1;
      if (at >= 0 && orders[at].stage === 'cancelled') return;
      count += 1;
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
    // A shop whose cards show a Track link until the order is done (`linklessDone`, Amazon's): a card with no link the
    // rules name is done (delivered or returned long ago) and has nothing to send. Not past the packages read, as the
    // links after them weren't.
    var done = rule.linklessDone === true && count < MOST_PACKAGES;
    orders.forEach(function (entry, index) {
      var ended = done && index < cards.length && all(cards[index], rule.links).length === 0;
      entry.nothing = !entry.packages.length && (entry.stage === 'cancelled' || nothingToSend(entry.order) || ended);
    });
    var next = null;
    all(doc, rule.next).some(function (link) {
      var target = onSite(link.getAttribute('href'));
      next = target ? target.href : null;
      return next !== null;
    });
    if (next === null && rule.more) next = moreOf(rule.more);
    // No order on the page: an empty list (none in the period it shows) where the rules' `list` is there and no link
    // names an order; otherwise the shop changed its page.
    var empty = !orders.length && all(doc, rule.list).length > 0 && !select(doc, 'a[href]').some(function (link) {
      var target = onSite(link.getAttribute('href'));
      return target !== null && param(target, params.order) !== null;
    });
    return { page: 'orders', understood: orders.length > 0 || empty, orders: orders, next: next };
  }

  /**
   * The next orders of a page that loads them as the reader scrolls, without a link to them (Amazon's phone page): the
   * page's state (`more.state`) names a token (`more.token`), and the next orders are this page with the token as its
   * `more.param` and the state's `more.carry` values as theirs. Null where the state names no token: the last orders.
   */
  function moreOf(more) {
    var state = stateBy(more.state);
    var token = state ? codeAt(state, more.token) : null;
    if (token === null || !here || typeof more.param !== 'string' || !more.param) return null;
    var target = new URL(here.href);
    target.searchParams.set(more.param, token);
    list(more.carry).forEach(function (name) {
      var value = typeof name === 'string' ? codeAt(state, name) : null;
      if (value !== null) target.searchParams.set(name, value);
    });
    return onSite(target.href) ? target.href : null;
  }

  // A Track page: the state the shop renders it from (JSON in a script), the number and carrier it shows, its updates.

  /** The JSON a Track page is rendered from (`read.track.state`), as `stateBy` reads it. */
  function pageState() {
    return stateBy((read.track || {}).state);
  }

  /**
   * The JSON a rule names on the page: a script's whole text (`{ css }`, Amazon's tagged with `attr` and `key`), or the
   * object a script assigns (`{ script }`, eBay's `window.__APP_INITIAL_STATE__`). Null where the rule names none.
   */
  function stateBy(rule) {
    if (!rule) return null;
    if (rule.script) return assigned(rule.script);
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

  /** The first text at the rules' JSON paths that isn't one of their `none` and that `fits`, where given. */
  function field(state, jsonPaths, most, fits) {
    var none = list((read.track || {}).none);
    var picked = null;
    each(state, list(jsonPaths)).some(function (value) {
      if (typeof value === 'number') value = String(value);
      picked = typeof value === 'string' && none.indexOf(value) < 0 ? clean(value, most) : null;
      if (picked !== null && fits) picked = fits(picked);
      return picked !== null;
    });
    return picked;
  }

  /** The page's code with a stage in the rules' table, else its first code, and that stage. */
  function codeOf(state, jsonPaths) {
    var none = list((read.track || {}).none);
    var codes = rules.codes || {};
    var found = each(state, list(jsonPaths)).filter(function (value) {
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
    return stageByWords(text, (read.track || {}).updateStages);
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
    var text = (state && field(state, fields.promise, 200)) || first(doc, track.promise, 200);
    // A page with no state of the shop's (AliExpress) says its stage in its words: its promise line's, else its newest
    // update's.
    if (!state && !status.stage) status.stage = stageOfUpdate(text) || (newest && newest.stage) || null;
    var parcel = {
      order: (state && field(state, fields.order, 80)) || (here && param(here, params.order)),
      shipment: (state && field(state, fields.shipment, 80)) || (here && param(here, params.shipment)),
      index: (state && field(state, fields.index, 20)) || (here && param(here, params.index)),
      code: status.code,
      stage: status.stage,
      text: text,
      number: (state && field(state, fields.number, 120, numberOf)) || numberOf(first(doc, track.number, 120)),
      carrier: (state && field(state, fields.carrier, 60)) || carrierOf(first(doc, track.carrier, 120)),
      timeZone: zone,
      updates: history.updates,
      dropped: history.dropped,
    };
    // Understood once the page shows what the shop renders it from, or, for a page the shop builds once it has loaded
    // (AliExpress), one of the elements the rules' `page` names.
    return { page: 'track', understood: state !== null || all(doc, track.page).length > 0, parcel: parcel };
  }

  /**
   * Asks the shop for the parcel's share link, as its Share button does (`read.track.share`, Amazon's): a POST of the
   * form the rules name to a path under the Track page's, with the page's own token (`token`, the first group of a
   * pattern over its inline scripts) and the parcel's order, shipment and package. Its answer lands in `peekShare` on
   * the reader's window: `{ done: true, link }`, the link where the shop's JSON answer says it worked (`ok`) and gives
   * an https address (`link`), else null. Answers whether it asked.
   */
  function share(parcel) {
    var rule = (read.track || {}).share || {};
    var view = doc.defaultView;
    if (!view || !view.XMLHttpRequest || !here || typeof rule.path !== 'string' || !under(rule.path, paths.track)) return false;
    var token = null;
    try {
      var pattern = new RegExp(rule.token);
      select(doc, 'script:not([src])').some(function (script) {
        var found = pattern.exec(script.textContent || '');
        token = found && found[1] ? found[1] : null;
        return token !== null;
      });
    } catch {
      return false;
    }
    var form = {};
    var missing = false;
    Object.keys(rule.form || {}).forEach(function (name) {
      var from = rule.form[name];
      var value = from === 'token' ? token : Object.prototype.hasOwnProperty.call(parcel, from) ? parcel[from] : null;
      if (typeof value === 'string' && value) form[name] = value;
      else missing = true;
    });
    if (missing || token === null) return false;
    Object.keys(rule.fixed || {}).forEach(function (name) {
      if (typeof rule.fixed[name] === 'string') form[name] = rule.fixed[name];
    });
    var body = Object.keys(form).map(function (name) {
      return encodeURIComponent(name) + '=' + encodeURIComponent(form[name]);
    }).join('&');
    var request = new view.XMLHttpRequest();
    var ended = function (link) { view.peekShare = { done: true, link: link }; };
    view.peekShare = { done: false };
    request.open('POST', here.origin + rule.path);
    request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
    request.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
    request.timeout = 8000;
    request.onload = function () {
      var link = null;
      try {
        var answer = JSON.parse(request.responseText);
        link = answer && answer[rule.ok] === true ? clean(answer[rule.link], 300) : null;
      } catch {
        link = null;
      }
      ended(link && /^https:\/\/[^\s/]+\/\S+$/.test(link) ? link : null);
    };
    request.onerror = function () { ended(null); };
    request.ontimeout = function () { ended(null); };
    request.send(body);
    return true;
  }

  // A page the reader didn't understand: what it is made of, in counts and shapes, so a shop's change shows without
  // anyone sending the page. No word of the page goes in it.

  /** A text's shape: each letter x (X for a capital) and each digit 0. */
  function shapeOf(text) {
    return String(text).replace(/\p{M}/gu, '').replace(/\p{L}|\p{N}/gu, function (char) {
      return /\p{N}/u.test(char) ? '0' : /[\p{Lu}\p{Lt}]/u.test(char) ? 'X' : 'x';
    });
  }

  /** Each selector of the rules, with the rule it is from: `{ rule: 'orders.card', entry }`. */
  var SELECTOR_RULES = [
    ['orders', ['card', 'links', 'box', 'items', 'status', 'placed', 'next', 'list']],
    ['track', ['page', 'state', 'promise', 'number', 'carrier']],
    ['track.updates', ['day', 'row', 'time', 'text', 'place']],
  ];
  var ruleSelectors = [];
  SELECTOR_RULES.forEach(function (group) {
    var section = at(read, group[0]) || {};
    group[1].forEach(function (key) {
      list(section[key]).forEach(function (entry) {
        if (typeof css(entry) === 'string' && css(entry)) ruleSelectors.push({ rule: group[0] + '.' + key, entry: entry });
      });
    });
  });

  /** The parts of the site's paths the rules name, in their paths and their selectors' links (`your-orders`). */
  var pathWords = Object.create(null);
  Object.keys(paths).filter(function (key) { return key !== 'language'; }).map(function (key) { return paths[key]; })
    .concat([(read.orders || {}).trackPaths, (read.orders || {}).skipPaths, ((read.orders || {}).overview || {}).paths])
    .concat(ruleSelectors.map(function (found) {
      var links = [];
      var pattern = /\[\s*href\s*[*^$|~]?=\s*['"]?([^'"\]]+)/g;
      var match;
      while ((match = pattern.exec(css(found.entry))) !== null) links.push(match[1]);
      return links;
    }))
    .forEach(function (entries) {
      list(entries).forEach(function (entry) {
        String(entry).split('/').forEach(function (part) {
          if (part) pathWords[part] = true;
        });
      });
    });

  /** An address's path with the parts the rules name and short ones (`gp`, `dp`); every other part is `*`. */
  function pathShape(target) {
    return pathOf(target).split('/').map(function (part) {
      return !part || pathWords[part] || /^[a-z]{1,3}$/.test(part) ? part : '*';
    }).join('/');
  }

  function paramNames(target) {
    var names = [];
    target.searchParams.forEach(function (value, name) {
      if (/^[A-Za-z_][\w.-]{0,39}$/.test(name) && names.indexOf(name) < 0) names.push(name);
    });
    return names.sort();
  }

  /** Each of the rules' selectors, with the rule it is from and how many elements it finds. */
  function selectorsOf() {
    return ruleSelectors.slice(0, MOST_CENSUS_SELECTORS).map(function (found) {
      return { rule: found.rule, selector: css(found.entry), count: select(doc, found.entry).length };
    });
  }

  /** A hash of the page's ids and class names, each once and without their numbers: how the page is made. */
  function fingerprintOf() {
    var names = Object.create(null);
    select(doc, '[id], [class]').forEach(function (element) {
      var id = element.getAttribute('id');
      if (id) names['#' + id.replace(/\d+/g, '0')] = true;
      String(element.getAttribute('class') || '').split(/\s+/).forEach(function (name) {
        if (name) names['.' + name.replace(/\d+/g, '0')] = true;
      });
    });
    var text = Object.keys(names).sort().join(' ');
    var hash = 0x811c9dc5;
    for (var index = 0; index < text.length; index++) hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193) >>> 0;
    return ('0000000' + hash.toString(16)).slice(-8);
  }

  /** The page's links to the site, grouped by their path's shape and their parameters' names, the most common first. */
  function linksOf() {
    var groups = Object.create(null);
    select(doc, 'a[href]').forEach(function (link) {
      var target = onSite(link.getAttribute('href'));
      if (!target) return;
      var shape = pathShape(target);
      var names = paramNames(target);
      var key = shape + '?' + names.join('&');
      if (!groups[key]) groups[key] = { key: key, entry: { path: shape, params: names, count: 0 } };
      groups[key].entry.count += 1;
    });
    return Object.keys(groups).map(function (key) { return groups[key]; }).sort(function (a, b) {
      return b.entry.count - a.entry.count || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
    }).slice(0, MOST_CENSUS_LINKS).map(function (group) { return group.entry; });
  }

  function census(page) {
    var view = doc.defaultView;
    var lang = doc.documentElement ? doc.documentElement.getAttribute('lang') : null;
    var onIt = Boolean(here && onSite(here.href));
    return {
      page: page,
      host: here && !onIt ? clean(here.hostname, 120) : null,
      path: onIt ? pathShape(here) : null,
      language: typeof lang === 'string' && /^[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]{1,8}){0,3}$/.test(lang) ? lang : null,
      width: view && typeof view.innerWidth === 'number' && isFinite(view.innerWidth) ? Math.round(view.innerWidth) : null,
      elements: doc.getElementsByTagName('*').length,
      fingerprint: fingerprintOf(),
      selectors: onIt ? selectorsOf() : [],
      links: onIt ? linksOf() : [],
    };
  }

  // A page a reader chose to send, masked in place: the picture the app then takes of it shows the page's layout with
  // no word, number or picture of theirs, and `sample` holds that layout, by the names the shop's markup uses.

  /** The words a masked page keeps: its languages' names of months and days, the shop's name, the rules' words. */
  function keptWords(state) {
    var kept = Object.create(null);
    var add = function (text) {
      (String(text || '').match(/\p{L}[\p{L}\p{M}]*/gu) || []).forEach(function (word) { kept[fold(word)] = true; });
    };
    var tags = locales(state);
    formsOf(tags).months.forEach(function (entry) { add(entry.name); });
    tags.forEach(function (tag) {
      ['long', 'short'].forEach(function (width) {
        try {
          var format = new Intl.DateTimeFormat(tag, { weekday: width, timeZone: 'UTC' });
          for (var day = 0; day < 7; day++) add(format.format(new Date(Date.UTC(2021, 0, 3 + day))));
        } catch {
          // An engine without the language keeps its months only.
        }
      });
    });
    relativeDays(tags).forEach(function (entry) { add(entry.word); });
    add(rules.name);
    var stages = (read.track || {}).updateStages || {};
    Object.keys(stages).forEach(function (stage) { list(stages[stage]).forEach(add); });
    return kept;
  }

  function masked(text, kept) {
    return String(text).replace(/\p{L}[\p{L}\p{M}]*|\p{N}+/gu, function (word) {
      return /^\p{L}/u.test(word) && kept[fold(word)] ? word : shapeOf(word);
    });
  }

  /** The document and the shadow roots open under it. */
  function roots() {
    var found = [doc];
    for (var index = 0; index < found.length; index++) {
      select(found[index], '*').forEach(function (element) {
        if (element.shadowRoot) found.push(element.shadowRoot);
      });
    }
    return found;
  }

  var TEXT_ATTRIBUTES = ['alt', 'title', 'aria-label', 'aria-valuetext', 'placeholder', 'value'];
  var GREY = 'brightness(0) invert(0.84)';

  function mask(root, kept) {
    var walker = doc.createTreeWalker(root, 4);
    var texts = [];
    for (var node = walker.nextNode(); node; node = walker.nextNode()) texts.push(node);
    texts.forEach(function (text) {
      var parent = text.parentNode ? text.parentNode.nodeName.toLowerCase() : '';
      if (parent !== 'script' && parent !== 'style') text.nodeValue = masked(text.nodeValue, kept);
    });
    select(root, TEXT_ATTRIBUTES.map(function (name) { return '[' + name + ']'; }).join(',')).forEach(function (element) {
      TEXT_ATTRIBUTES.forEach(function (name) {
        var value = element.getAttribute(name);
        if (value) element.setAttribute(name, masked(value, kept));
      });
    });
    select(root, 'input, textarea').forEach(function (field) {
      try {
        if (field.type !== 'file' && typeof field.value === 'string' && field.value) field.value = masked(field.value, kept);
      } catch {
        // A field that won't take a value shows its masked attribute.
      }
    });
    // Each picture a grey box of its size: its pixels black, then grey.
    select(root, 'img, picture, svg, video, canvas, iframe, object, embed, input[type="image"]').forEach(function (element) {
      if (!element.style) return;
      element.style.setProperty('background', '#000', 'important');
      element.style.setProperty('filter', GREY, 'important');
    });
    var view = doc.defaultView;
    if (!view || !view.getComputedStyle) return;
    select(root, '*').forEach(function (element) {
      var image = element.style ? view.getComputedStyle(element).backgroundImage : null;
      if (image && image.indexOf('url(') >= 0) element.style.setProperty('background-image', 'none', 'important');
    });
  }

  /** A code the page's state uses (`IN_TRANSIT`), a locale or a time zone: kept as it is in the masked state. */
  function keptCode(text) {
    return Object.prototype.hasOwnProperty.call(rules.codes || {}, text) || list((read.track || {}).none).indexOf(text) >= 0
      || /^[A-Z]+(?:_[A-Z]+)+$/.test(text) || /^[a-z]{2,3}[-_][A-Z]{2}$/.test(text)
      || (/^[A-Z][A-Za-z]+\/[A-Za-z_/+-]{2,40}$/.test(text) && validZone(text));
  }

  /** A name the page's code uses (`page-state`, `orderId`): letters first, fewer than three digits. */
  function codeName(text) {
    return /^[A-Za-z_$][\w$.-]{0,60}$/.test(text) && (text.match(/\d/g) || []).length < 3;
  }

  /**
   * Data a page's script holds (a Track page's state) with its keys and codes, every other string a shape and every
   * number 0; with `names`, the data a script's attribute holds, whose strings are its code's names.
   */
  function maskedData(value, depth, names) {
    if (value === null || typeof value === 'boolean') return value;
    if (typeof value === 'number') return 0;
    if (typeof value === 'string') return keptCode(value) || (names && codeName(value)) ? value : shapeOf(value).slice(0, 200);
    if (depth >= 30 || typeof value !== 'object') return null;
    if (Array.isArray(value)) return value.slice(0, 50).map(function (entry) { return maskedData(entry, depth + 1, names); });
    var copy = Object.create(null);
    Object.keys(value).slice(0, 200).forEach(function (key) {
      copy[codeName(key) ? key : shapeOf(key).slice(0, 60)] = maskedData(value[key], depth + 1, names);
    });
    return copy;
  }

  function parsed(text) {
    try {
      return { value: JSON.parse(text) };
    } catch {
      return null;
    }
  }

  /** The attributes the rules' selectors and places name, beside those every page's layout is told by. */
  var KEPT_ATTRIBUTES = ['id', 'class', 'role', 'type', 'name', 'lang', 'dir', 'for', 'hidden', 'disabled', 'checked',
    'selected', 'colspan', 'rowspan', 'data-component', 'data-testid'];
  ruleSelectors.forEach(function (found) {
    var pattern = /\[\s*([A-Za-z_:][-\w:.]*)/g;
    var match;
    while ((match = pattern.exec(css(found.entry))) !== null) {
      if (KEPT_ATTRIBUTES.indexOf(match[1].toLowerCase()) < 0) KEPT_ATTRIBUTES.push(match[1].toLowerCase());
    }
    var attr = typeof found.entry.attr === 'string' ? found.entry.attr.toLowerCase() : null;
    if (attr && KEPT_ATTRIBUTES.indexOf(attr) < 0) KEPT_ATTRIBUTES.push(attr);
  });

  /** A link as the masked page keeps it: its path's shape, and on the site each parameter's shape. */
  function hrefShape(value) {
    var text = String(value || '').trim();
    var target = address(text);
    if (!text || text.charAt(0) === '#' || !target || !/^https?:$/.test(target.protocol)) return '#';
    // Another site's link: only its path's shape, on a host that is none.
    if (!onSite(target.href)) return 'https://elsewhere.invalid' + pathShape(target);
    var query = [];
    target.searchParams.forEach(function (parameter, name) {
      if (query.length < 20) {
        query.push(encodeURIComponent(/^[A-Za-z_][\w.-]{0,39}$/.test(name) ? name : shapeOf(name).slice(0, 40))
          + '=' + encodeURIComponent(shapeOf(parameter).slice(0, 40)));
      }
    });
    return target.origin + pathShape(target) + (query.length ? '?' + query.join('&') : '');
  }

  /** A name the markup gives (an id, a class): a run of letters and digits with three digits or more is its shape. */
  function nameShape(value) {
    return String(value).replace(/[A-Za-z0-9]+/g, function (run) {
      return (run.match(/\d/g) || []).length >= 3 ? shapeOf(run) : run;
    });
  }

  var VOID = /^(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
  var LEFT_OUT = /^(?:script|style|noscript|template|link|meta|base|head)$/;
  var EMPTIED = /^(?:svg|math|iframe|object|canvas|video|audio)$/;

  function escaped(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * The masked page's layout, at most MOST_SAMPLE long: its elements with the attributes it keeps, their masked text,
   * and its scripts that hold data (a Track page's state), masked; no other script, style or head.
   */
  function layoutOf(kept) {
    var parts = [];
    var size = 0;
    var cut = false;
    var push = function (text) {
      parts.push(text);
      size += text.length;
    };
    var attributes = function (element, data) {
      var text = '';
      Array.prototype.slice.call(element.attributes).forEach(function (attribute) {
        var name = attribute.name.toLowerCase();
        var json = data && /^data-/.test(name) ? parsed(attribute.value) : null;
        var value;
        if (json) value = JSON.stringify(maskedData(json.value, 0, true));
        else if (name === 'href') value = hrefShape(attribute.value);
        else if (TEXT_ATTRIBUTES.indexOf(name) >= 0) value = masked(attribute.value, kept);
        else if (KEPT_ATTRIBUTES.indexOf(name) >= 0) {
          value = nameShape(attribute.value);
          if (!/^[\w\s:.,/#=+-]{0,200}$/.test(value)) value = masked(value, kept);
        } else return;
        text += ' ' + name + '="' + escaped(value) + '"';
      });
      return text;
    };
    var visit = function (node, depth) {
      if (size > MOST_SAMPLE) {
        cut = true;
        return;
      }
      if (node.nodeType === 3) {
        push(escaped(masked(node.nodeValue, kept)));
        return;
      }
      if (node.nodeType !== 1) return;
      var tag = node.nodeName.toLowerCase();
      var type = tag === 'script' ? String(node.getAttribute('type') || '').toLowerCase() : '';
      var data = type && !/javascript|ecmascript|module|jscript/.test(type) ? parsed(node.textContent || '') : null;
      if (!/^[a-z][a-z0-9-]*$/.test(tag) || (!data && LEFT_OUT.test(tag))) return;
      push('<' + tag + attributes(node, data !== null) + '>');
      if (VOID.test(tag)) return;
      if (data) push(JSON.stringify(maskedData(data.value, 0, false)).replace(/</g, '\\u003c'));
      else if (!EMPTIED.test(tag) && depth < 200) {
        for (var child = node.firstChild; child; child = child.nextSibling) visit(child, depth + 1);
      }
      push('</' + tag + '>');
    };
    var html = doc.documentElement;
    push('<!doctype html><html' + (html ? attributes(html, false) : '') + '><head><meta charset="utf-8"><title>'
      + escaped(masked(doc.title || '', kept)) + '</title></head>');
    if (doc.body) visit(doc.body, 0);
    if (doc.head) select(doc.head, 'script').forEach(function (script) { visit(script, 0); });
    push('</html>');
    return { layout: parts.join(''), cut: cut };
  }

  function sample(answer) {
    if (answer.page === 'signIn' || answer.page === 'check' || !here || !onSite(here.href) || doc.querySelector('input[type="password"]')) {
      return null;
    }
    var kept = keptWords(pageState());
    roots().forEach(function (root) { mask(root, kept); });
    return layoutOf(kept);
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
  } else if (under(path, paths.orders) || list(paths.ordersAlso).some(function (prefix) { return under(path, prefix); })) {
    answer = ordersPage();
  } else {
    answer = { page: 'other', understood: false };
  }
  answer.schema = SCHEMA;
  answer.rules = rules.version || null;
  if (answer.understood !== true || options.sample === true) answer.census = census(answer.page);
  if (options.sample === true) answer.sample = sample(answer);
  if (options.share === true && (read.track || {}).share) {
    answer.share = answer.page === 'track' && answer.understood === true && share(answer.parcel);
  }
  return answer;
})
