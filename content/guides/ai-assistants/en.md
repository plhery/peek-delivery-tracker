---
title: Track your parcels in ChatGPT, Claude or Gemini
description: Connect Peek to ChatGPT, Claude or Gemini and ask where your parcels are, or have it add the tracking numbers from your emails. Who can, and how to set it up.
slug: track-parcels-chatgpt-claude-gemini
picture: Pip, the parcel with a face, leaning out of a chat window on a laptop, where a question about this week's parcels gets a short list in reply.
published: 2026-11-19
updated: 2026-12-25
---

You can track your parcels in Claude, ChatGPT or Gemini by connecting them to [Peek](/), a free parcel tracker: the assistant can then tell you where your parcels are and add the tracking numbers you give it. You need a Peek account, and each assistant decides who can: Claude on any plan, ChatGPT at chatgpt.com and in its apps (on any plan, Free and Go too, iPhone and Android apps included), Gemini in English (in the US for adults with a personal Google Account, elsewhere through its Developer Mode), and OpenClaw for whoever runs it.

## Can ChatGPT, Claude or Gemini track my parcels?

Yes, once you connect them to Peek. Each assistant sets its own conditions:

| Assistant | Where it works | Who can add Peek |
| --- | --- | --- |
| Claude | claude.ai, and Claude's desktop, iPhone and Android apps | Any plan. On a Team or Enterprise plan, an owner adds Peek first |
| ChatGPT | At chatgpt.com and in the ChatGPT apps | Any plan, Free and Go too. In a workspace, an admin may have to allow Peek first |
| Gemini | Connected at gemini.google.com, then in the Gemini app too | In English. In the US: 18 or over, with a personal Google Account and History on. Elsewhere: through Gemini's Developer Mode |
| OpenClaw | The computer or server you run it on, in the chats its agents answer | Whoever runs it, from a terminal there |
| Another assistant | Any that lets you add a custom connector or MCP server | Whoever can add one there |

On Peek's side, any account can connect one (a guest can't), and Peek is free.

Home Assistant connects through Peek's own integration instead: see the guide [Track your parcels in Home Assistant](guide:home-assistant).

## How do I add Peek to Claude, ChatGPT or Gemini?

You add Peek in the assistant, from its directory or with Peek's address for assistants: `https://peektracker.com/mcp`. The steps below are [Peek's own](https://peektracker.com/assistants); signed in on Peek's website or in its apps, they're also under "Settings" → "Deliveries" → "Assistants", with a "Copy address" button.

### Claude

:::steps
- Open "Peek Parcel Tracker" | In [Claude's connector directory](https://claude.ai/directory/peek-parcel-tracker), or in Claude: open "Customize › Connectors", select "+" and search for Peek.
- Select "Connect" | Claude then asks you to sign in to Peek.
- Sign in to Peek | Choose what Claude may do, then select "Allow".
- Turn Peek on in a chat | Select "+" at the bottom left, then "Connectors", and turn Peek on.
:::

On a Team or Enterprise plan, an owner adds Peek first: "Organization settings › Connectors", "Browse connectors", then "Add to your team".

If Claude doesn't list "Peek Parcel Tracker", add Peek as a custom connector on claude.ai or in the desktop app (the Free plan allows one):

:::steps
- Open "Customize › Connectors" | Select "+ Add", then "Add custom connector".
- Name it Peek | Paste `https://peektracker.com/mcp` and select "Continue".
- Keep the sign-in settings Claude finds | Select "Continue", then "Add".
:::

### ChatGPT

:::steps
- Open "Peek Parcel Tracker" | In [ChatGPT's plugin directory](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31), or in ChatGPT: open "Plugins" in the sidebar and search for Peek.
- Select "Install plugin" | Then "Connect".
- Sign in to Peek | Choose what ChatGPT may do, then select "Allow".
- Pick Peek in a chat | Type @ in a new chat and pick Peek.
:::

### Gemini

Google's help page says that to connect a custom app such as Peek, you must "Be 18 or over and in the US", use a personal Google Account, not a work or school one, and "Have History on". You connect it at gemini.google.com, and it then works in the Gemini mobile app too, in English only. Google names no paid plan. Google's page and Peek's both say to add Peek's address in Gemini's "Settings", then "Connected Apps", under "Custom apps".

Outside the US, Gemini's "Settings" have no "Connected Apps". Add Peek through "Developer Mode" there instead: Google made it for testing apps like Peek, and Peek then works in your chats and in the Gemini app, as it does in the US.

:::steps
- Open "Developer Mode" | In Gemini's "Settings" on gemini.google.com, or at gemini.google.com/devmode. Select "Create new".
- Paste Peek's address | Paste `https://peektracker.com/mcp` and select "Next". Tick the box to accept the risks, then select "Connect", then "Agree and continue".
- Sign in to Peek | Peek calls it "Google": choose what it may do, then select "Allow".
- Select "Connect" again | Gemini saves Peek. Then type @ in a chat and pick Peek.
:::

### OpenClaw

OpenClaw is an assistant you run yourself, on your own computer or server. You add Peek from a terminal there, and its agents then use your Peek account in every chat, whoever they're talking to.

:::steps
- Add Peek | Run `openclaw mcp set peek '{"url":"https://peektracker.com/mcp","transport":"streamable-http","auth":"oauth"}'`.
- Sign in to Peek | Run `openclaw mcp login peek` and open the link it prints. Peek calls it "OpenClaw MCP": choose what it may do, then select "Allow".
- Ask your agent | Send it a message about your parcels. There's no need to restart the Gateway.
:::

If your browser is on another device, the page it opens after you sign in won't load: copy that page's full address and run `openclaw mcp login peek --callback-url '<the address>'`.

Before OpenClaw v2026.12.1, `openclaw mcp set` and `openclaw mcp login` won't run while its Gateway does: stop the Gateway first with `openclaw gateway stop`, and start it again with `openclaw gateway start` once you're signed in.

## What can I ask it?

Ask in your own words, for example:

- “Look through my emails and add the tracking numbers you find.” This works when the assistant can read your mail itself, for example through its own Gmail connector: Peek never reads your email.
- “What’s arriving this week?”
- “Where’s my parcel from IKEA?”
- “Archive everything that’s been delivered.”
- “What was my latest delivered parcel?”

It can also pick out the parcels that need you, such as one waiting at a pickup point or one whose carrier needs the delivery postcode, and those expected today, in your time zone. If you let it change your parcels, give it the postcode and Peek saves it for that parcel and checks again; Peek never sends a postcode back.

To add parcels, give it a tracking number or the shipping part of an email: Peek follows each tracking number it finds, up to 20 at a time, and keeps only the numbers, the name given and the links it needs, never the text. A link to a shop's own tracking or order page, such as H&M's "Follow package" or the "View your order" link in a Shopify shop's order confirmation, adds the parcels that page names, or has Peek wait until the shop ships. A tracking link shared from the Amazon app adds its parcel too. An order number isn't a tracking number: [here's how to tell them apart](guide:find-tracking-number).

### Amazon orders

Amazon's emails usually hold no tracking number. So the assistant needs to open pages and click in a browser where you're signed in to Amazon. The most reliable is your own, on a computer: Claude in Chrome, or a Work chat in the ChatGPT desktop app with its browser extension. An assistant with a browser of its own in the cloud, such as a ChatGPT dot, can ask you to sign in to Amazon there; Amazon may turn such a browser away, and the assistant is told to stop then rather than work around it. From a chat with no browser, or one where it can only read your open tabs, it can't reach your orders, and it's told to say so rather than try, and to tell you where to copy the numbers yourself. An assistant that can browse the Amazon site you're signed in to is told to open "Your Orders", then "Track package", and send the carrier and "Tracking ID", never the order number. It may only read there: never buy, cancel, return or change anything, or sign in for you. Otherwise, find the number yourself: [our Amazon guide](guide:amazon-orders) shows where. A parcel Amazon delivers itself, with no tracking ID, is tracked only in your Amazon account.

## Can the assistant delete or change my parcels?

It deletes a parcel for good, with its history, only when you ask: it's told to ask you first, naming the parcel, and to archive it instead when you only want it off your list. An order not shipped yet, which has no tracking number, it can remove from your list. The rest is up to you: when you connect it, Peek's screen ("Connect Claude to Peek?", for example) shows your email address and a tick box for each permission the assistant asks for:

| Permission on Peek's screen | What the assistant can then do |
| --- | --- |
| "See your parcels: where each one is, when it’s expected, its history, your note and what Peek kept from your emails" | List your parcels, the orders not shipped yet and the shops Peek waits for, open one with its scans, your note, what Peek kept from your emails, whether it's shared and whether its notifications are on, ask the carrier for news now, and tell Peek when the carrier's own tracking website shows a parcel otherwise |
| "Add parcels from the tracking numbers you give it" | Add parcels |
| "Change your parcels’ name, note, shop, carrier or notifications, share them, archive, restore or delete them, and remove orders not shipped yet" | Rename a parcel or an order not shipped yet, write its note, add or remove its photos and PDFs and remove what Peek kept from an email, change its shop or carrier, change an order's day and stage, turn its notifications or Peek's emails off or on, share it through a link, archive or restore it, follow two numbers of one parcel as one or keep them apart, stop waiting for a shop, delete a parcel for good, and remove an order not shipped yet from your list |

Untick what you don't want; "Allow" stays greyed out until one box is ticked. If you later ask for something you didn't allow, the assistant is told to connect Peek again with that permission.

## What does the assistant see, and how do I disconnect it?

It receives what you allowed: your parcels' names, senders, carriers, tracking numbers, statuses, expected days, pickup points and scans, and your note on a parcel with the names of its photos and PDFs, never the files. When it opens a parcel, it also gets what Peek kept from your forwarded emails about it: the items, order number, pickup or return code and days to return (see [adding parcels by email](guide:add-parcels-by-email)). Never the recipient's name, or the postcode or phone digits you gave: a scan that names the recipient, who signed, a code or a door reaches it only as its stage, such as "Delivered". A scan's place stays as the carrier wrote it, so it can name the delivery town and its postcode. Its provider's own privacy terms then apply. Peek's [privacy notice](https://peektracker.com/privacy.html) says what Peek keeps about each assistant you connect. When it tells Peek that the carrier's own tracking website shows a parcel otherwise, Peek's team reads the report to fix the tracking; Peek keeps it with the tracking number and what Peek showed, not with your account.

To disconnect an assistant, on Peek's website or in its apps:

:::steps
- Open "Settings" | From the round button at the top with the first letter of your email address.
- Select "Assistants" | Under "Deliveries". Each assistant shows what it may do and when it was last used.
- Select "Disconnect" | Next to the assistant.
:::

You can also remove Peek in the assistant's own settings. A connection unused for 60 days ends by itself, and deleting your Peek account deletes its connected assistants.

## Why can't I add Peek to my assistant?

Usually it's the plan, the country or the account:

- **Your plan or country.** Check the table above, and on a team or workspace plan ask its owner or admin.
- **No Peek account.** Sign in when the assistant asks, with a six-digit code Peek emails you, or with Google or Apple where the screen offers it. Your first sign-in creates the account.
- **Peek asks you to sign in again.** Allowing an assistant needs a recent sign-in, even when you're signed in: sign in, then select "Allow".
- **"This link can’t connect an assistant".** Start connecting again from your assistant.

More cases are under "If something goes wrong" on [Peek's assistants page](https://peektracker.com/assistants), and Peek's [help page](https://peektracker.com/support.html) says how to reach Peek.

:::sources
- [Peek: Connect Peek to Claude, ChatGPT or Gemini](https://peektracker.com/assistants) – who can, each assistant's steps, what to ask, what Peek shares, troubleshooting
- [Peek on GitHub: each assistant's setup](https://github.com/plhery/peek-delivery-tracker/blob/main/src/assistants/setups.tsx) – steps and menu names, signing in before the last step
- [Peek on GitHub: English wording](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/en.json) – plans and places, permissions, troubleshooting
- [Peek on GitHub: the assistants' tools](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – what an assistant can list, add, edit and delete, Amazon
- [ChatGPT: Meet dots](https://learn.chatgpt.com/docs/dots) – a dot's own browser in the cloud and its sign-in request
- [Peek on GitHub: the consent screen](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/AssistantConsentScreen.tsx) – tick boxes, Allow, recent sign-in
- [Peek on GitHub: Settings, Assistants](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/Assistants.tsx) – address, connected assistants, Disconnect
- [Peek: Privacy notice](https://peektracker.com/privacy.html) – what an assistant receives, what Peek keeps, 60 days, account deletion
- [Peek on GitHub: Terms](https://github.com/plhery/peek-delivery-tracker/blob/main/TERMS.md) – free, no fees or subscription
- [Peek: Help](https://peektracker.com/support.html) – signing in with a six-digit code
- [Claude Help Center: Get started with custom connectors using remote MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) – custom connector steps, one on the Free plan
- [Peek Parcel Tracker in ChatGPT's plugin directory](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) – the listing, "Install plugin"
- [OpenAI Help Center: Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) – "Plugins" in the sidebar, on the web, desktop and phone, "Install plugin", @ to use one, availability by plan, workspace and region
- [OpenAI Help Center: Connecting and managing app accounts in ChatGPT](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) – "Connect", signing in, "Settings > Plugins" to disconnect
- [Gemini Apps Help: Connect & manage custom apps for Gemini Apps](https://support.google.com/gemini/answer/17209137?hl=en&co=GENIE.Platform%3DDesktop) – who can connect a custom app, History on, English, connecting on the web
- [Google for Developers: Test, debug, and evaluate in Gemini Apps Developer Mode](https://developers.google.com/connected-apps/mcp/dev-mode/usage) – opening Developer Mode, adding a server as a custom app, its dialogs and buttons
- [OpenClaw: Transports and OAuth](https://docs.openclaw.ai/cli/mcp/transports) – saving a server with OAuth, `openclaw mcp login` while the Gateway runs, `--callback-url`, one shared sign-in
- [OpenClaw: Connect MCP servers](https://docs.openclaw.ai/tools/mcp) – agents use a saved server's tools from the next message
- [OpenClaw on GitHub: MCP commands and the Gateway](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-state-owner.ts) – `mcp set` saved through the running Gateway
- [OpenClaw on GitHub: signing in to MCP servers](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-oauth.ts) – `mcp login` with the Gateway running, and `--callback-url`
:::
