# Microsoft Store

Peek's Windows app is the web app in a Microsoft Store package made with
[PWABuilder](https://www.pwabuilder.com): Edge runs `https://peektracker.com` in its own
window, with the site's sign-in, notifications, badge, share target, icon menu and widget. The
pages come from the site, so a deploy reaches the Store's app as it reaches the browser; a new
package is needed only for a new name, icon or identity.

## Package

1. In [Partner Center](https://partner.microsoft.com/dashboard/apps-and-games/overview), Apps and
   games → New product → MSIX or PWA app, reserve the name.
2. Product management → Product identity gives `Package/Identity/Name` (the package id),
   `Package/Identity/Publisher` (the publisher id, `CN=…`) and
   `Package/Properties/PublisherDisplayName`.
   Peek's are `plhery.PeekPackageDeliveryTracker`, `CN=ADCFBE62-B20A-4DF5-82B2-F22F2B8C341A` and
   `plhery`; its Store ID is `9MWQCVHZZBLQ`, its package family name
   `plhery.PeekPackageDeliveryTracker_1f6gag3gpa3k6`.
3. On PWABuilder, enter `https://peektracker.com`, Package for stores → Windows, give those three
   values and a version higher than the last one sent, keep Enable Widgets ticked, and download
   the zip. PWABuilder reads the live manifest for the widget, so package after the deploy that
   changed it.
4. Upload its `.msixbundle` and `.classic.appxbundle` to the submission's Packages; the Store
   signs them.

The package claims `peektracker.com` for its links, and Windows opens those that
`/.well-known/windows-app-web-link` names in the app: parcel links and invitations. The server
writes the file from `WINDOWS_APP_PACKAGE_FAMILY_NAME` ([DEPLOYMENT.md](../DEPLOYMENT.md)).

## Listing

[`listing/`](listing) has the title, short description, description, product features and
keywords for each of the app's languages, with Partner Center's limits at the top of
[`en-US.md`](listing/en-US.md). They adapt the [Google Play](../google-play/README.md) listing to
the Windows app: no label scanner, but Windows notifications, the taskbar badge, the icon's menu,
sharing from other apps and a widget, and no URL, which the description can't hold. `en-US.md`
says “package”, `en-GB.md` “parcel”. The title, Peek: Package Delivery Tracker, is the name
reserved in Partner Center, the same in every language, and the package's display name.

The screenshots, 1920 × 1080, are store frames as on the other stores, eight in each language: a
headline above the app's window, which shows the demo with its bar hidden. They are the first
screen, the list, the Add sheet, Peek AI, the notifications, the passport, the map and the widget.
The window's frame and the notifications are drawn. The English (United States) ones say “package”
where the English (United Kingdom) ones say “parcel”.

## App details

- Free, with no in-app purchases and no ads.
- Category Productivity.
- Privacy policy `https://peektracker.com/privacy.html`, website `https://peektracker.com`,
  support `https://peektracker.com/support.html`.
- Age ratings: no violence, gambling or purchases; friends a reader invites see each other's
  delivery counts and stamps, never parcels or messages.

## On the website

`MICROSOFT_STORE_ID` holds the Store ID (Product identity) in the app's environment
([DEPLOYMENT.md](../DEPLOYMENT.md)). The landing's apps and its foot list the Windows app beside
the others on every device, and on Windows Settings offers the Store's page too.

Edge opens the Store's app with `app-info://platform/microsoft-store` as its first page's
referrer; the app keeps that, and tags its events `store=microsoft`
([ANALYTICS.md](../ANALYTICS.md)). Partner Center counts the installs.

## Widget

The manifest's `widgets` entry puts “Parcels” in the Windows 11 widgets board, laid out as the
iPhone and Mac widget: a card for each parcel while the size holds them (one, two or three), a
pass in its carrier's colours for each while it holds twice as many, else rows under the app
list's sections and a line for the others. Each opens its parcel; with none on the way, the
widget says what the app's list says and a tap opens the add sheet. The board draws
`public/widgets/parcels.json`, an Adaptive Card template that `npm run widget-template` writes
([`generate-widget-template.mjs`](../../scripts/generate-widget-template.mjs)), with data the service worker gives it
([`widgetBoardWorker.ts`](../../src/lib/widgetBoardWorker.ts)). The worker can't read the account,
so the open app writes the list to Cache Storage, worded for the next week's days
([`widgetBoardSnapshot.ts`](../../src/lib/widgetBoardSnapshot.ts)), and the worker redraws it
every hour and whenever the app writes it again. Without an account in that browser, the front
door's list writes the parcels this browser follows, under the names it gave them, each opening
its link's page; one no longer updated stays off. Until a list was written, and once an account
signs out, the widget shows its description and opens the app.
The trucks, the carriers' marks, Pip and the cards' surfaces are pictures the server draws at
`/widgets/pictures/` ([`widgetPictures.ts`](../../src/lib/widgetPictures.ts)), light and dark,
under names that change with what they draw. The template picks them by the theme the board
says, else by the app's: a surface then is a tint the board's background shows through. The
cards draw no route.
PWABuilder's package declares it where Enable Widgets is ticked, as it is for a manifest with
`widgets`; an app installed from Edge shows it only on Windows 11 with the Windows App SDK
runtime.

The picker's pictures, `public/widgets/parcels-picker-<language>.png`, 600 × 608, are the
medium widget drawn from the template with two sample parcels.
