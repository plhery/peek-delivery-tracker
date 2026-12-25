import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import { CARRIER_CATALOG } from 'universal-parcel-scraper';
import { drawingsRoot, drawnFiles, guideDrawings } from './generate-guide-drawings.mjs';
import { carrierLocalesModule, carriersModule, checkDated, guidesModule, readCarrierIndex, readCarriers, readGuides } from './generate-guides.mjs';
import { SUPPORTED_LOCALES } from '../src/lib/locale.ts';

const content = fileURLToPath(new URL('../content/guides', import.meta.url));
const generated = fileURLToPath(new URL('../src/generated/guides.ts', import.meta.url));
const carrierContent = fileURLToPath(new URL('../content/carriers', import.meta.url));
const carriersGenerated = fileURLToPath(new URL('../src/generated/carriers.ts', import.meta.url));
const carrierLocalesGenerated = fileURLToPath(new URL('../src/generated/carrierLocales.ts', import.meta.url));

/** The files read so far. Whatever changes a file, or puts another in its place, moves its number or its change time. */
const read = new Map();
function dataOf(file) {
  const { ino, ctimeNs } = lstatSync(file, { bigint: true });
  const known = read.get(file);
  if (known?.ino === ino && known.ctimeNs === ctimeNs) return known.data;
  const data = readFileSync(file);
  read.set(file, { ino, ctimeNs, data });
  return data;
}

/** Every folder and file under a folder, by its path there: a file with its content, a folder with null. */
function contents(root, folder = root, found = new Map()) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name);
    found.set(path.relative(root, file), entry.isDirectory() ? null : dataOf(file));
    if (entry.isDirectory()) contents(root, file, found);
  }
  return found;
}

/** This checkout's own part of the copies' names, so that runs in two clones never share a copy. */
const checkout = createHash('sha256').update(fileURLToPath(new URL('..', import.meta.url))).digest('hex').slice(0, 8);

/**
 * A copy of a folder (an empty one without a source) for one case at a time to break, in a temporary folder whose
 * name stays the same from run to run. Each run copies only what differs, and puts back what each case changed: a
 * fresh copy for each case wrote thousands of new paths every run, and macOS's fseventsd grows with every new path.
 */
function scratch(name, source) {
  const directory = path.join(tmpdir(), `peek-test-${name}-${checkout}`);
  let original;
  let clean = false;
  const putBack = () => {
    original ??= source ? contents(source) : new Map();
    mkdirSync(directory, { recursive: true });
    const now = contents(directory);
    for (const file of now.keys()) if (!original.has(file)) rmSync(path.join(directory, file), { recursive: true, force: true });
    for (const [file, data] of original) {
      const target = path.join(directory, file);
      const current = now.get(file);
      if (data === null) {
        if (current !== null) {
          rmSync(target, { force: true });
          mkdirSync(target);
        }
      } else if (!current?.equals(data)) {
        if (current === null) rmSync(target, { recursive: true, force: true });
        writeFileSync(target, data);
      }
    }
    clean = true;
  };
  return {
    /** The copy, as its source is, even after a case that failed before putting it back. */
    take() {
      if (!clean) putBack();
      clean = false;
      return directory;
    },
    putBack,
  };
}

const guidesCopy = scratch('guides', content);
const carriersCopy = scratch('carriers', carrierContent);
const picturesCopy = scratch('guide-pictures', fileURLToPath(new URL('../public/guide-pictures', import.meta.url)));
const datedCopy = scratch('dated');

/** A copy of the guides to break in one place. */
function copy(change) {
  const directory = guidesCopy.take();
  const [first] = JSON.parse(readFileSync(path.join(directory, 'index.json'), 'utf8'));
  const file = (locale) => path.join(directory, first, `${locale}.md`);
  change({ directory, first, file, edit: (locale, from, to) => writeFileSync(file(locale), readFileSync(file(locale), 'utf8').replace(from, to)) });
  return directory;
}

function refuses(change, message) {
  const directory = copy(change);
  try {
    assert.throws(() => readGuides(directory), message);
  } finally {
    guidesCopy.putBack();
  }
}

test('every guide is complete in every language, and the list the app links is current', () => {
  assert.equal(readFileSync(generated, 'utf8'), guidesModule(readGuides()), 'src/generated/guides.ts is stale. Run npm run guides.');
});

test('every guide has a picture', async () => {
  const drawings = await guideDrawings();
  for (const { id } of readGuides()) assert.ok(drawings.has(`${id}.svg`), `src/guides/scenes.tsx draws no picture for ${id}`);
  assert.deepEqual(drawnFiles(), [...drawings.keys()].sort(), 'public/guide-pictures misses a drawing or holds an old one. Run npm run guide-drawings.');
  for (const [name, drawing] of drawings) assert.equal(readFileSync(path.join(drawingsRoot, name), 'utf8'), drawing, `public/guide-pictures/${name} is stale. Run npm run guide-drawings.`);
});

test('a drawing’s file holds every tone, class and id it names', async () => {
  for (const [name, drawing] of await guideDrawings()) {
    const named = (pattern) => new Set([...drawing.matchAll(pattern)].map(([, value]) => value));
    const set = named(/(--[\w-]+)\s*:/g);
    for (const tone of named(/var\((--[\w-]+)/g)) assert.ok(set.has(tone), `${name} has no ${tone}`);
    const ids = named(/ id="([^"]+)"/g);
    for (const id of named(/url\(#([^)]+)\)/g)) assert.ok(ids.has(id), `${name} has no #${id}`);
    for (const motion of named(/animation: ([\w-]+)/g)) assert.ok(drawing.includes(`@keyframes ${motion}{`), `${name} has no ${motion}`);
    assert.doesNotMatch(drawing, /https?:(?!\/\/www\.w3\.org\/2000\/svg")/, `${name} asks for something elsewhere`);
  }
});

test('a guide missing in one language is refused', () => {
  refuses(({ file }) => rmSync(file('pl')), /pl\.md is missing/);
});

test('a translation whose drawings differ from the English guide’s, or that lost most of its text, is refused', () => {
  refuses(({ edit }) => edit('fr', /^:::sources$/m, ':::steps\n- Une | Deux\n:::\n\n:::sources'), /differ from the English guide/);
  refuses(({ file }) => {
    const [head, body] = readFileSync(file('de'), 'utf8').split(/\n---\n/);
    const [lead] = body.trim().split(/\n\n/);
    writeFileSync(file('de'), `${head}\n---\n\n${lead}\n\n:::sources\n- [Quelle](https://source.example/)\n:::\n`);
  }, /differ from the English guide|a part is missing/);
});

test('a picture is a light WebP in its guide’s folder, as large as the page says or twice that', () => {
  const real = fileURLToPath(new URL('../public/guide-pictures', import.meta.url));
  const sample = readFileSync(path.join(real, 'amazon-orders', 'track-en.webp'));
  const check = (line, write, message) => {
    const pictures = picturesCopy.take();
    const directory = copy(({ first, edit }) => {
      for (const language of ['en', 'de', 'fr', 'it', 'es', 'pt', 'pl']) edit(language, /\n:::sources\n/, `\n:::picture ${line(first)}\nA sample page.\n:::\n\n:::sources\n`);
      mkdirSync(path.join(pictures, first));
      write(path.join(pictures, first, 'page.webp'));
    });
    try {
      if (message) assert.throws(() => readGuides(directory, readCarrierIndex(), pictures), message);
      else assert.equal(readGuides(directory, readCarrierIndex(), pictures).length, JSON.parse(readFileSync(path.join(directory, 'index.json'), 'utf8')).length);
    } finally {
      guidesCopy.putBack();
      picturesCopy.putBack();
    }
  };
  const copied = (file) => writeFileSync(file, sample);
  check((id) => `${id}/page.webp 480x300`, copied);
  check((id) => `${id}/page.webp 960x600`, copied);
  check((id) => `${id}/page.webp 500x300`, copied, /is 960x600; the page says 500x300/);
  check(() => 'amazon-orders/track-en.webp 480x300', copied, /belongs in public\/guide-pictures\//);
  check((id) => `${id}/other.webp 480x300`, copied, /other\.webp is missing/);
  check((id) => `${id}/page.webp 480x300`, (file) => writeFileSync(file, Buffer.alloc(200)), /is not a WebP picture/);
  check((id) => `${id}/page.webp 480x300`, (file) => writeFileSync(file, Buffer.concat([sample, Buffer.alloc(150_000)])), /weighs \d+ bytes/);
});

test('a link to a guide that does not exist, a shared address and a long title are refused', () => {
  refuses(({ edit }) => edit('en', /\n## /, '\nSee [this](guide:no-such-guide).\n\n## '), /guide:no-such-guide" leads nowhere/);
  refuses(({ directory, edit }) => {
    const [, second] = JSON.parse(readFileSync(path.join(directory, 'index.json'), 'utf8'));
    const slug = /^slug: (.+)$/m.exec(readFileSync(path.join(directory, second, 'it.md'), 'utf8'))[1];
    edit('it', /^slug: .+$/m, `slug: ${slug}`);
  }, /Two it guides share the address/);
  refuses(({ edit }) => edit('es', /^title: .+$/m, `title: ${'largo '.repeat(14)}`), /the title has 83 characters/);
});

test('a folder the list does not name, and an id that is no slug, are refused', () => {
  refuses(({ directory, first }) => cpSync(path.join(directory, first), path.join(directory, 'unlisted'), { recursive: true }), /unlisted is not listed/);
  refuses(({ directory, first }) => {
    renameSync(path.join(directory, first), path.join(directory, 'Bad_Id'));
    const index = path.join(directory, 'index.json');
    writeFileSync(index, readFileSync(index, 'utf8').replace(`"${first}"`, '"Bad_Id"'));
  }, /"Bad_Id" is not an id/);
});

test('a guide links a carrier’s page only in a language the carrier is written in', () => {
  // The guides already link the carriers that have pages; one more is written in English and French only.
  const carriers = [...readCarrierIndex(), { id: 'some-carrier', languages: ['en', 'fr'] }];
  const directory = copy(({ edit }) => {
    edit('en', /\n## /, '\nAsk [the carrier](carrier:some-carrier).\n\n## ');
    edit('fr', /\n## /, '\nDemande au [transporteur](carrier:some-carrier).\n\n## ');
  });
  try {
    assert.equal(readGuides(directory, carriers).length, JSON.parse(readFileSync(path.join(directory, 'index.json'), 'utf8')).length);
  } finally {
    guidesCopy.putBack();
  }
  const refusesWith = (change, message) => {
    const broken = copy(change);
    try {
      assert.throws(() => readGuides(broken, carriers), message);
    } finally {
      guidesCopy.putBack();
    }
  };
  refusesWith(({ edit }) => edit('de', /\n## /, '\nFrag den [Paketdienst](carrier:some-carrier).\n\n## '), /de\.md: "carrier:some-carrier" leads to no carrier's page in this language/);
  refusesWith(({ edit }) => edit('en', /\n## /, '\nAsk [nobody](carrier:no-such-carrier).\n\n## '), /en\.md: "carrier:no-such-carrier" leads to no carrier's page/);
});

test('a checker names only a carrier Peek tracks by itself, and every translation names the same one', () => {
  const manual = Object.keys(CARRIER_CATALOG).find((id) => CARRIER_CATALOG[id].tracking?.mode !== 'automatic');
  assert.ok(manual);
  refuses(({ edit }) => edit('en', /^:::checker$/m, ':::checker no-such-carrier'), /en\.md: ":::checker no-such-carrier" names no carrier Peek tracks by itself/);
  refuses(({ edit }) => edit('en', /^:::checker$/m, `:::checker ${manual}`), new RegExp(`en\\.md: ":::checker ${manual}" names no carrier Peek tracks by itself`));
  refuses(({ edit }) => edit('en', /^:::checker$/m, ':::checker celeritas'), /differ from the English guide/);
});

test('French titles are listed as French guides are set, the no-break spaces written as their escapes', () => {
  const directory = copy(({ edit }) => edit('fr', /^title: .+$/m, 'title: Colis : où est-il ?'));
  try {
    const written = guidesModule(readGuides(directory));
    assert.match(written, /Colis\\u00a0: où est-il\\u202f\?"/);
    assert.doesNotMatch(written, /[\u202f\u00a0]/);
  } finally {
    guidesCopy.putBack();
  }
});

/** The carriers' list as the site has it. */
const carrierIndex = () => JSON.parse(readFileSync(path.join(carrierContent, 'index.json'), 'utf8'));
/** The links the written modules list in each language, and Peek's languages they have carriers' pages in. */
const listedIn = (carriers) => {
  const written = carriersModule(carriers);
  return {
    links: JSON.parse(written.slice(written.indexOf('= {') + 2, written.indexOf(';\n', written.indexOf('= {')))),
    locales: JSON.parse(/export const CARRIER_LOCALES: readonly Locale\[\] = (.*);/.exec(carrierLocalesModule(carriers))[1]),
  };
};

/** A copy of the carriers' pages to break in one place. */
function copyCarriers(change) {
  const directory = carriersCopy.take();
  const indexFile = path.join(directory, 'index.json');
  const index = JSON.parse(readFileSync(indexFile, 'utf8'));
  const file = (id, locale) => path.join(directory, id, `${locale}.md`);
  change({
    directory, index, first: index[0], file,
    edit: (id, locale, from, to) => writeFileSync(file(id, locale), readFileSync(file(id, locale), 'utf8').replace(from, to)),
    list: (entries) => writeFileSync(indexFile, JSON.stringify(entries)),
  });
  return directory;
}

function refusesCarriers(change, message) {
  const directory = copyCarriers(change);
  try {
    assert.throws(() => readCarriers(directory), message);
  } finally {
    carriersCopy.putBack();
  }
}

/** A page whose questions' section holds these questions and answers instead of its own. */
function asking(source, ...questions) {
  const start = source.lastIndexOf('\n## ');
  const heading = source.slice(start, source.indexOf('\n', start + 1));
  return `${source.slice(0, start)}${heading}\n\n${questions.join('\n\n')}\n${source.slice(source.indexOf('\n:::sources'))}`;
}

test('every carrier’s page is complete in its languages, and the list the app links is current', () => {
  const carriers = readCarriers();
  assert.equal(readFileSync(carriersGenerated, 'utf8'), carriersModule(carriers), 'src/generated/carriers.ts is stale. Run npm run guides.');
  assert.equal(readFileSync(carrierLocalesGenerated, 'utf8'), carrierLocalesModule(carriers), 'src/generated/carrierLocales.ts is stale. Run npm run guides.');
});

test('the carriers’ list names each once, by an id, under a carrier of the scraper’s catalog, in English and other languages a page can be written in', () => {
  refusesCarriers(({ index, list }) => list([...index, index[0]]), /lists each carrier once/);
  refusesCarriers(({ index, first, list }) => list([{ ...first, id: 'Bad_Id' }, ...index.slice(1)]), /"Bad_Id" is not an id/);
  refusesCarriers(({ index, first, list }) => list([{ ...first, catalog: 'no-such-carrier' }, ...index.slice(1)]), /"no-such-carrier" is no carrier of Universal Parcel Scraper's catalog/);
  refusesCarriers(({ index, first, list }) => list([{ ...first, name: ' ' }, ...index.slice(1)]), /has no name/);
  refusesCarriers(({ index, first, list }) => list([{ ...first, colour: 'red' }, ...index.slice(1)]), /is a carrier's id, catalog, name and languages/);
  const [{ languages: written }] = carrierIndex();
  for (const languages of [written.filter((locale) => locale !== 'en'), [...written, 'xx'], [...written, 'en']]) {
    refusesCarriers(({ index, first: carrier, list }) => list([{ ...carrier, languages }, ...index.slice(1)]), /is written in English and in other languages a page can be written in/);
  }
});

test('a carrier’s claim page is an https address one of its pages cites', () => {
  refusesCarriers(({ index, first, list }) => list([{ ...first, claim: 'http://claims.example/' }, ...index.slice(1)]), /claim "http:\/\/claims\.example\/" is not an https address/);
  refusesCarriers(({ index, first, list }) => list([{ ...first, claim: 'https://claims.example/' }, ...index.slice(1)]), /claim https:\/\/claims\.example\/ is cited in none of its pages' sources/);
});

test('a page the list names is there, and nothing it does not name is', () => {
  refusesCarriers(({ first: carrier, file }) => rmSync(file(carrier.id, 'en')), /en\.md is missing: index\.json lists/);
  const unlisted = ['de', 'fr', 'it', 'es', 'pt', 'pl'].find((locale) => !carrierIndex()[0].languages.includes(locale));
  refusesCarriers(({ first: carrier, file }) => cpSync(file(carrier.id, 'en'), file(carrier.id, unlisted)), new RegExp(`${unlisted}\\.md is not one of the languages index\\.json lists`));
  refusesCarriers(({ first: carrier, file }) => writeFileSync(path.join(path.dirname(file(carrier.id, 'en')), 'notes.txt'), 'notes'), /notes\.txt is not one of the languages/);
  refusesCarriers(({ directory, first: carrier }) => cpSync(path.join(directory, carrier.id), path.join(directory, 'unlisted'), { recursive: true }), /content\/carriers\/unlisted is not listed in index\.json/);
  refusesCarriers(({ directory }) => writeFileSync(path.join(directory, 'draft.md'), 'A draft.'), /content\/carriers\/draft\.md is not listed/);
  // What a Mac leaves in a folder is no page.
  const directory = copyCarriers(({ directory: copied, first: carrier }) => {
    writeFileSync(path.join(copied, '.DS_Store'), '');
    writeFileSync(path.join(copied, carrier.id, '.DS_Store'), '');
  });
  try {
    assert.equal(readCarriers(directory).length, carrierIndex().length);
  } finally {
    carriersCopy.putBack();
  }
});

test('a page with a long title, a short description, or its sources anywhere but last is refused', () => {
  refusesCarriers(({ first: carrier, edit }) => edit(carrier.id, 'en', /^title: .+$/m, `title: ${'long '.repeat(13)}`), /the title has 64 characters/);
  refusesCarriers(({ first: carrier, edit }) => edit(carrier.id, 'en', /^description: .+$/m, 'description: Too short.'), /the description has 10 characters; write 110 to 165/);
  // Quotes around a title are kept, so the page would show them.
  refusesCarriers(({ first: carrier, edit }) => edit(carrier.id, 'en', /^title: (.+)$/m, 'title: "$1"'), /en\.md: the title is wrapped in quotes, which the page would show/);
  refusesCarriers(({ first: carrier, edit }) => edit(carrier.id, 'en', /\n:::sources\n/, '\n:::sources\n- [Twice](https://source.example/)\n:::\n\n:::sources\n'), /a carrier page ends with its ":::sources"/);
  refusesCarriers(({ first: carrier, file }) => writeFileSync(file(carrier.id, 'en'), `${readFileSync(file(carrier.id, 'en'), 'utf8').trimEnd()}\n\nA last word.\n`), /a carrier page ends with its ":::sources"/);
});

test('a list item glued to the end of the line before it is refused, in a guide and in a carrier\'s page', () => {
  // An edit that lost the line break between two bullets.
  refuses(({ edit }) => edit('pt', /\n:::sources\n/, '\n- Primeiro ponto, mais IVA.- **CTT, Encomenda Expresso:** segundo ponto.\n\n:::sources\n'),
    /pt\.md: a list item starts in the middle of a line \("….*IVA\.- \*\*CTT.*…"\): put it on a line of its own/);
  refuses(({ edit }) => edit('de', /\n:::sources\n/, '\n- Erster Punkt im Lager. - **DPD:** zweiter Punkt.\n\n:::sources\n'), /de\.md: a list item starts in the middle of a line/);
  refusesCarriers(({ first: carrier, edit }) => edit(carrier.id, 'en', /\n:::sources\n/, '\n1. First step, then wait.2. **Second step:** collect it.\n\n:::sources\n'),
    /en\.md: a list item starts in the middle of a line/);
});

test('a page asks 3 to 5 questions in its last section, each ending with "?" and answered below it', () => {
  const ask = (...questions) => ({ first: carrier, file }) => writeFileSync(file(carrier.id, 'en'), asking(readFileSync(file(carrier.id, 'en'), 'utf8'), ...questions));
  const question = (number) => `### Question ${number}?\n\nAnswer ${number}.`;
  refusesCarriers(ask(question(1), question(2)), /its last section asks 2 questions, each a "### " heading; ask 3 to 5/);
  refusesCarriers(ask(...[1, 2, 3, 4, 5, 6].map(question)), /asks 6 questions/);
  refusesCarriers(ask(question(1), question(2), '### A statement.\n\nAn answer.'), /"A statement\." stands among the questions, and ends with "\?"/);
  refusesCarriers(ask(question(1), question(2), '### Who answers?', question(4)), /"Who answers\?" has no answer below it/);
  // A section with no question at all asks none.
  refusesCarriers(ask('Only a paragraph.'), /asks 0 questions/);
});

test('a page links a guide, or another carrier’s page in its own language, and nothing else', () => {
  const link = (target) => ({ first: carrier, edit }) => edit(carrier.id, 'en', /\n## /, `\nSee [this](${target}).\n\n## `);
  refusesCarriers(link('guide:no-such-guide'), /en\.md: "guide:no-such-guide" leads nowhere/);
  refusesCarriers(link(`carrier:${carrierIndex()[0].id}`), new RegExp(`en\\.md: "carrier:${carrierIndex()[0].id}" leads to no other carrier's page in this language`));
  refusesCarriers(link('carrier:no-such-carrier'), /"carrier:no-such-carrier" leads to no other carrier's page/);
  // A carrier written in a language another carrier is not.
  const index = carrierIndex();
  const [from, locale, to] = index.flatMap((carrier) => carrier.languages.flatMap((language) => index
    .filter((other) => !other.languages.includes(language)).map((other) => [carrier, language, other]))).at(0);
  refusesCarriers(({ edit }) => edit(from.id, locale, /\n## /, `\n[${to.name}](carrier:${to.id}).\n\n## `), new RegExp(`${from.id}/${locale}\\.md: "carrier:${to.id}" leads to no other carrier's page in this language`));
});

test('an English page has 600 words, a translation about as many, and two pages of a language never one address', () => {
  refusesCarriers(({ first: carrier, file }) => {
    const source = readFileSync(file(carrier.id, 'en'), 'utf8');
    const head = source.slice(0, source.indexOf('\n---\n') + 5);
    writeFileSync(file(carrier.id, 'en'), `${head}\nA short lead.\n\n## Questions\n\n### One?\n\nYes.\n\n### Two?\n\nYes.\n\n### Three?\n\nYes.\n\n:::sources\n- [Source](https://source.example/)\n:::\n`);
  }, /en\.md has \d+ words; a page worth finding has at least 600/);
  const translatedCarrier = carrierIndex().find(({ languages }) => languages.length > 1);
  const locale = translatedCarrier.languages.find((language) => language !== 'en');
  refusesCarriers(({ edit }) => edit(translatedCarrier.id, locale, /\n## /, `\n${'Wort '.repeat(1500)}\n\n## `), new RegExp(`${locale}\\.md has \\d+ words where the English page has \\d+: a part is missing or doubled`));
  refusesCarriers(({ index, edit }) => {
    const slug = /^slug: (.+)$/m.exec(readFileSync(path.join(carrierContent, index[0].id, 'en.md'), 'utf8'))[1];
    edit(index[1].id, 'en', /^slug: .+$/m, `slug: ${slug}`);
  }, /Two en carrier pages share the address/);
});

test('an English page never says which scans Peek leaves in the carrier’s words, as scraper releases change them', () => {
  const says = (sentence) => ({ first, edit }) => edit(first.id, 'en', /\n## /, `\n${sentence}\n\n## `);
  const refused = new RegExp(`${carrierIndex()[0].id}/en\\.md says which scans Peek leaves in the carrier's words`);
  refusesCarriers(says('Times are local. `Delivered` appears in Peek\'s own words, the others as Example Post writes them.'), refused);
  refusesCarriers(says('Scans keep the carrier\'s wording, except `Delivered`.'), refused);
  refusesCarriers(says('The wordings stay Portuguese, apart from the group\'s English steps, such as "Order created".'), refused);
  refusesCarriers(says('Peek files each scan under a stage. Statuses keep Example Post\'s Spanish wording.'), refused);
  refusesCarriers(says('Scans stay in Hungarian.'), refused);
  const directory = copyCarriers(says('Some scans stay in Chinese, in the carrier\'s own words. `已签收` means the parcel was delivered. Scans abroad stay on Russian Post\'s site.'));
  try {
    assert.doesNotThrow(() => readCarriers(directory));
  } finally {
    carriersCopy.putBack();
  }
});

test('the list the app links holds, in each language, its carriers in order with their name and brand colour, French titles set as French is', () => {
  const directory = copyCarriers(({ index, first: carrier, file, list }) => {
    if (!carrier.languages.includes('fr')) {
      list([{ ...carrier, languages: [...carrier.languages, 'fr'] }, ...index.slice(1)]);
      // The English page as a French one, without its links to carriers that have no French page.
      writeFileSync(file(carrier.id, 'fr'), readFileSync(file(carrier.id, 'en'), 'utf8').replace(/\[([^\]]+)\]\(carrier:[^)]+\)/g, '$1'));
    }
    writeFileSync(file(carrier.id, 'fr'), readFileSync(file(carrier.id, 'fr'), 'utf8').replace(/^title: .+$/m, 'title: Colis : où est-il ?').replace(/^slug: .+$/m, 'slug: colis-ou-est-il'));
  });
  try {
    const index = JSON.parse(readFileSync(path.join(directory, 'index.json'), 'utf8'));
    const carriers = readCarriers(directory);
    const written = carriersModule(carriers);
    assert.match(written, /"title": "Colis\\u00a0: où est-il\\u202f\?"/);
    assert.doesNotMatch(written, /[  ]/);
    const { links, locales } = listedIn(carriers);
    assert.deepEqual(locales, SUPPORTED_LOCALES.filter((locale) => index.some(({ languages }) => languages.includes(locale))));
    for (const locale of SUPPORTED_LOCALES) {
      const listed = index.filter(({ languages }) => languages.includes(locale));
      assert.deepEqual(links[locale].map(({ id, name, color }) => ({ id, name, color })), listed.map(({ id, name, catalog }) => ({ id, name, color: CARRIER_CATALOG[catalog].color })), locale);
      for (const link of links[locale]) assert.match(link.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
    assert.equal(links.fr[0].slug, 'colis-ou-est-il');
  } finally {
    carriersCopy.putBack();
  }
});

test('a page in a language with pages alone is listed under its language, and links a carrier in its language or else in English', () => {
  const index = carrierIndex();
  const [carrier, other] = index;
  const finnish = (link) => ({ list, file }) => {
    list([{ ...carrier, languages: [...carrier.languages, 'fi'] }, ...index.slice(1)]);
    // The English page as a Finnish one: its links to carriers lead to their English pages.
    writeFileSync(file(carrier.id, 'fi'), readFileSync(file(carrier.id, 'en'), 'utf8').replace(/^slug: .+$/m, 'slug: lahetysten-seuranta').replace(/\n## /, `\n${link}\n\n## `));
  };
  const directory = copyCarriers(finnish(`[${other.name}](carrier:${other.id}).`));
  try {
    const carriers = readCarriers(directory);
    assert.match(carriersModule(carriers), /export const CARRIER_LINKS: Record<PageLanguage, readonly CarrierLink\[\]>/);
    const { links, locales } = listedIn(carriers);
    assert.deepEqual(Object.keys(links), ['en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk', 'nl', 'sv', 'da', 'nb', 'fi', 'cs', 'sk', 'hu', 'ro', 'bg', 'el', 'hr', 'sl', 'lt', 'lv', 'et', 'sr']);
    assert.deepEqual(links.fi.filter(({ id }) => id === carrier.id).map(({ id, slug }) => ({ id, slug })), [{ id: carrier.id, slug: 'lahetysten-seuranta' }]);
    // A language no carrier is written in lists none, and Peek's own have their carriers' page only once one is.
    for (const language of Object.keys(links).filter((language) => language !== 'fi' && !index.some(({ languages }) => languages.includes(language)))) {
      assert.deepEqual(links[language], []);
    }
    assert.deepEqual(locales, SUPPORTED_LOCALES.filter((locale) => links[locale].length > 0));
    assert.ok(!locales.includes('fi'));
  } finally {
    carriersCopy.putBack();
  }
  refusesCarriers(finnish('[Nobody](carrier:no-such-carrier).'), /fi\.md: "carrier:no-such-carrier" leads to no other carrier's page in this language/);
  refusesCarriers(finnish(`[Itself](carrier:${carrier.id}).`), new RegExp(`fi\\.md: "carrier:${carrier.id}" leads to no other carrier's page`));
});

test('a Greek page asks its questions with ";", as Greek does', () => {
  const index = carrierIndex();
  const carrier = index.find(({ languages }) => !languages.includes('el'));
  const greek = (mark) => ({ list, file }) => {
    list(index.map((listed) => (listed === carrier ? { ...carrier, languages: [...carrier.languages, 'el'] } : listed)));
    const questions = [1, 2, 3].map((number) => `### Ερώτηση ${number}${mark}\n\nΑπάντηση ${number}.`);
    writeFileSync(file(carrier.id, 'el'), asking(readFileSync(file(carrier.id, 'en'), 'utf8').replace(/^slug: .+$/m, 'slug: entopismos'), ...questions));
  };
  const directory = copyCarriers(greek(';'));
  try {
    assert.ok(readCarriers(directory).find(({ id }) => id === carrier.id).pages.el);
  } finally {
    carriersCopy.putBack();
  }
  refusesCarriers(greek('?'), /el\.md: "Ερώτηση 1\?" stands among the questions, and ends with ";"/);
});

test('a Chinese page asks its questions with the full-width "？", and its description takes 60 to 85 characters, as Chinese does', () => {
  const index = carrierIndex();
  const carrier = index.find(({ languages }) => !languages.includes('zh'));
  const chinese = (mark, description = '这个包裹现在到哪里了：快递单号长什么样，每条物流状态是什么意思，包裹几天不动、派送失败或被退回时，应该先找卖家还是先找快递公司。') => ({ list, file }) => {
    list(index.map((listed) => (listed === carrier ? { ...carrier, languages: [...carrier.languages, 'zh'] } : listed)));
    const questions = [1, 2, 3].map((number) => `### 问题 ${number}${mark}\n\n回答 ${number}。`);
    // Chinese is an app language: its page links only carriers with a Chinese page, and none has one here.
    const english = readFileSync(file(carrier.id, 'en'), 'utf8').replace(/\[([^\]]+)\]\(carrier:[^)]+\)/g, '$1');
    writeFileSync(file(carrier.id, 'zh'), asking(english.replace(/^slug: .+$/m, 'slug: genzong').replace(/^description: .+$/m, `description: ${description}`), ...questions));
  };
  const directory = copyCarriers(chinese('？'));
  try {
    assert.ok(readCarriers(directory).find(({ id }) => id === carrier.id).pages.zh);
  } finally {
    carriersCopy.putBack();
  }
  refusesCarriers(chinese('?'), /zh\.md: "问题 1\?" stands among the questions, and ends with "？"/);
  refusesCarriers(chinese('？', '太短了。'), /zh\.md: the description has 4 characters; write 60 to 85/);
});

test('every dated line still holds, and its page still says it', () => {
  checkDated();
});

test('a dated line stops the build once its last day has passed, and so does an entry its page no longer says', () => {
  const directory = datedCopy.take();
  try {
    mkdirSync(path.join(directory, 'guides', 'returns'), { recursive: true });
    writeFileSync(path.join(directory, 'guides', 'returns', 'en.md'), 'Returns start until 8 January.');
    const entry = { page: 'guides/returns/en.md', line: 'until 8 January', until: '2027-01-08', then: 'Drop the line.' };
    checkDated([entry], directory, '2027-01-08');
    assert.throws(() => checkDated([entry], directory, '2027-01-09'), /still says "until 8 January", which held until 2027-01-08\. Drop the line\. Then remove its entry/);
    assert.throws(() => checkDated([{ ...entry, line: 'until 9 January' }], directory, '2027-01-01'), /no longer says "until 9 January"/);
    assert.throws(() => checkDated([{ ...entry, until: '8 January' }], directory, '2027-01-01'), /the last day they hold/);
    assert.throws(() => checkDated([{ ...entry, page: '../returns.md' }], directory, '2027-01-01'), /the last day they hold/);
    assert.throws(() => checkDated([{ ...entry, also: 1 }], directory, '2027-01-01'), /the last day they hold/);
  } finally {
    datedCopy.putBack();
  }
});
