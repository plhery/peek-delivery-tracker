// domutils 4.1 fixes how long deep pages take, and drops isTag and the like, which cheerio-select 2.1 calls.
// This is the released domutils with them added back, from where domutils 3 took them; package.json puts it
// under cheerio. Remove it, and the override, once a cheerio that asks for domutils 4 is out.
export * from 'domutils-released';
export { hasChildren, isCDATA, isComment, isDocument, isTag, isText } from 'domhandler';
