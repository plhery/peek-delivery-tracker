# Microsoft Store

Peek's Windows app is the web app in a Microsoft Store package made with
[PWABuilder](https://www.pwabuilder.com): Edge runs `https://peektracker.com` in its own
window, with the site's sign-in, notifications, badge, share target and icon menu. The pages
come from the site, so a deploy reaches the Store's app as it reaches the browser; a new package
is needed only for a new name, icon or identity.

## Package

1. In [Partner Center](https://partner.microsoft.com/dashboard/apps-and-games/overview), Apps and
   games → New product → MSIX or PWA app, reserve the name.
2. Product management → Product identity gives `Package/Identity/Name` (the package id),
   `Package/Identity/Publisher` (the publisher id, `CN=…`) and
   `Package/Properties/PublisherDisplayName`.
3. On PWABuilder, enter `https://peektracker.com`, Package for stores → Windows, give those three
   values and a version higher than the last one sent, and download the zip.
4. Upload its `.msixbundle` and `.classic.appxbundle` to the submission's Packages; the Store
   signs them.

## Listing

[`listing/`](listing) has the title, short description, description, product features and
keywords for each of the app's languages, with Partner Center's limits at the top of
[`en-US.md`](listing/en-US.md). They are the [Google Play](../google-play/README.md) listing's, for
what the Windows app does: no label scanner or widget; Windows notifications, the taskbar badge,
the icon's menu and sharing from other apps instead. `en-US.md` says “package”, `en-GB.md`
“parcel”. The title is the name reserved in Partner Center, and the package's display name.

The screenshots, 1920 × 1080, are the demo with its bar hidden, six in each language: the list, a
parcel's page, the opened map, Peek AI, the passport and the Add sheet.

## App details

- Free, with no in-app purchases and no ads.
- Category Productivity.
- Privacy policy `https://peektracker.com/privacy.html`, website `https://peektracker.com`,
  support `https://peektracker.com/support.html`.
- Age ratings: no violence, gambling or purchases; readers share parcels only with friends they
  invite.

## Once it is listed

Set `MICROSOFT_STORE_ID` to the 12-character Store ID (Product identity) in the app's
environment ([DEPLOYMENT.md](../DEPLOYMENT.md)). On Windows, a browser without its own install
prompt then offers the Store's page from the landing's apps and from Settings.

Edge opens the Store's app with `app-info://platform/microsoft-store` as its first page's
referrer; the app keeps that, and its events carry `store=microsoft`
([ANALYTICS.md](../ANALYTICS.md)). Partner Center counts the installs.
