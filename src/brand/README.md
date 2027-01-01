# Visual identity

## The mark

`mark.json` holds the app's mark: two eyes on a yellow tile, one drawing for every size.
`PeekMark` draws it on the web; `PeekMarkArtwork.swift` holds the same shapes for the iPhone
app, its widget and its Share extension, so edit both together. `npm run icons` draws the
icon files in `public/icons`, `AppIcon.icon`, the Icon Composer document Xcode draws the iPhone, iPad
and Mac app's icon from, and the link previews: `public/og.png` from
`public/og.svg`, and one `public/og-<language>.png` per other language, with the words of
`shared/locales`. It also writes their versions to `src/lib/peekPictures.json`. Run it
after editing the mark, the preview or its words.

The app's icon has a dark look too, in `mark.json`'s `dark`: the eyes turn yellow on a dark tile. The
system makes the tinted and clear looks itself.

`public/og.svg` is drawn by hand: it holds its own copy of the mark, of Pip and of the
five trucks it shows, so redraw them there when they change. Every page shares this
picture unless it draws its own, as a shared parcel, the sample and an invitation do.

The eyes belong to the mark alone: the name beside it is set in plain type, and Pip, the
parcel with a face, is a separate drawing.

## Carriers

`identities.json` owns the app's carrier families, explicit palettes and decals.
Catalog colours come from Universal Parcel Scraper. `palette.json` defines fallback
colours and palette mixing; `truck.json` defines the shared truck geometry. The dark card's
mix then takes its `tone`: one lightness for every carrier, a softer chroma and amber for
yellows, unless that comes out brighter than the mix, so card text never loses contrast.
`toneExamples` holds pairs the web, iPhone and Android tests all check. On that card a
truck under 3:1 against it (`below`, as for any picture's shapes) gets a lit outline: `litEdge`
lifts its colour's lightness and softens its chroma, and `litEdgeExamples` holds cases the tests check. In the dark the
truck's glass and tyres take their `dark` paints.

`truck.json` spells every outline twice: `d` for the web's SVG, and `points` or `segments`,
the same outline in straight lines, for the iPhone app's canvas.

`scripts/generate-brand.mjs` writes `src/generated/brand.ts`, which leaves `points` and
`segments` out so the browser does not download them, and the liveries' shapes to
`src/generated/liveries.ts`, which only the server reads. A page draws each truck's livery
from its own file, `/liveries/<version>/<livery>.svg` (`app/liveries`), and the carrier
picker draws every livery from `all.svg`. The version is a hash of the shapes, so a
browser keeps each file for good. The iOS resource generator writes the whole data to
`Brand.json`. Web and native parity tests check their rendering
inputs. Run `npm run brand:generate` after editing them: it writes those two files alone, so
the iPhone's catalog and detection files keep the scraper release `main` pins.

Several carrier IDs can share a family. Exactly one family member declares each explicit
palette or decal; other members only name the family. See [sources](SOURCES.md).
