# Advanced switches

Settings > Preferences > Advanced holds small tweaks a few readers want, such as one more
detail on a parcel's card. Each is off until the reader switches it on, comes to the website
first, and can be removed later if almost nobody keeps it on. The section shows only while
it holds a switch.

## Adding a switch

1. **Declare it** in `shared/advanced-switches.json`, by its name in camel case:
   `{ "name": "lastScanLocation" }`. A switch that only changes another names that one and
   comes after it: `{ "name": "lastScanTime", "requires": "lastScanLocation" }`. It can be
   switched only while the other is on. The section lists the switches in this order.
2. **Write its words** in `shared/locales/en.json`: `advanced.<name>` for the switch and
   `advanced.<name>Hint` for one line on what it changes. Add the other languages you can;
   the maintainers write the rest.
3. **Count it**: add `advanced-<name in kebab case>-on` and `-off` to the actions in
   `shared/analytics.json` (`advanced-last-scan-location-on` for `lastScanLocation`), then
   run `npm run ios:resources`. The section sends them, and the "Advanced switches on" panel
   in `ops/grafana/users-and-parcels.json` counts the accounts with each switch on
   (`metrics.advanced_switches`).
4. **Read it** where it changes something: `useAdvancedSwitch('<name>')` from
   `src/lib/advancedSwitches.ts` is true while it is on.

The section keeps the choice in this browser and, for an account, with its other
preferences (`advanced` in `contracts/openapi.json`), so it follows the account to its other
devices and the apps can read it later. A new switch needs no migration and no server or
settings code: the server takes the names the file declares. `src/lib/advancedSwitchList.test.tsx`
checks that each switch has its words and its events.
