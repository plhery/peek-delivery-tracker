# Authentication

Sign-in goes through Supabase Auth: Google, Sign in with Apple (off by default),
email one-time codes, or a configured OpenID Connect (OIDC) provider. SMTP sends
email codes; deployments using only OIDC do not need it.

## Configuration

Frontend build values (optional when configured at runtime):

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://supabase.example.com
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_example
NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true
NEXT_PUBLIC_AUTH_APPLE_ENABLED=false
NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED=false
```

Server runtime values:

```dotenv
SUPABASE_URL=https://supabase.example.com
SUPABASE_PUBLIC_URL=https://supabase.example.com
SUPABASE_PUBLISHABLE_KEY=sb_publishable_example
SUPABASE_SERVICE_ROLE_KEY=server-only-service-role-key
AUTH_GOOGLE_ENABLED=true
AUTH_APPLE_ENABLED=false
AUTH_EMAIL_OTP_ENABLED=false
```

The server reads `SUPABASE_PUBLIC_URL` (or runtime `NEXT_PUBLIC_SUPABASE_URL`),
`SUPABASE_PUBLISHABLE_KEY` (or runtime `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) and the `AUTH_*`
flags from its environment at each request and hands them to the pages through `SiteProvider` and
`GET /api/public/instance`. They replace the `NEXT_PUBLIC_*` values built into an image, which
stay as defaults, so one environment serves Peek's published image and a build of your own.

The URL and publishable key are public; RLS protects the rows. The service-role key
bypasses RLS. It must never get a `NEXT_PUBLIC_` prefix or appear in logs, screenshots,
build arguments or git.

The iPhone app reads the same public values from the gitignored
`ios/Configuration/Local.xcconfig`. It completes PKCE in `ASWebAuthenticationSession` and
keeps the session in Keychain. Add its callback to the Supabase redirect allow list:

```text
peekdeliverytracker://auth-callback
```

On self-hosted Supabase, configure GoTrue through environment variables (site URL, allow
list, SMTP, templates). The hosted dashboard doesn't configure a self-hosted Auth server.

Turn off the methods the apps don't use. The self-hosted template turns on phone sign-up
with auto-confirm, which hands out a confirmed account for any phone number and a
password, with no text message. It also turns on anonymous sign-ins, and manual linking,
which lets a signed-in session attach another sign-in method. Peek never links by hand: a
sign-in whose email the provider has verified joins the account with that email by itself.

```dotenv
GOTRUE_EXTERNAL_PHONE_ENABLED=false
GOTRUE_SMS_AUTOCONFIRM=false
GOTRUE_EXTERNAL_ANONYMOUS_USERS_ENABLED=false
GOTRUE_SECURITY_MANUAL_LINKING_ENABLED=false
```

Web sign-in with Google, Apple or OIDC returns to the origin it started on, which must be the
Site URL or in the allow list. The return carries no path or query: a parcel the address
asked for (`/?parcel=<id>`, as a delivery email links it) is noted for the tab before
leaving and opened after the return. When the site answers on more than one host
([DEPLOYMENT.md](DEPLOYMENT.md)), set `GOTRUE_SITE_URL` to the canonical origin and list
every origin in `GOTRUE_URI_ALLOW_LIST`, next to the iPhone callback. Providers return
through the Supabase callback, so their consoles don't name the app's host as a redirect.

## OpenID Connect

An identity provider such as Authentik or Keycloak can be a sign-in method, or the only
one. Supabase creates the Peek account on first sign-in and keeps the session; enrollment,
password recovery and MFA are the provider's.

Register the provider with the
[Supabase Auth admin API](https://supabase.com/docs/guides/self-hosting/self-hosted-custom-oauth-providers)
(Auth v2.196.0 or later): issuer, client ID, client secret and the `openid profile email`
scopes. The secret stays in Supabase; Peek only needs the provider's `custom:` identifier
and the name on the button. In the identity provider, allow the redirect
`https://supabase.example.com/auth/v1/callback`.

Supabase Auth checks two things:

- The provider's discovery, token and key endpoints are HTTPS and resolve to a public
  address. A provider only reachable on the LAN is refused.
- The signed ID token carries `sub`, `email` and `email_verified: true`. Email from the
  userinfo endpoint alone is not enough; in Authentik, turn on **Include claims in
  id_token**.

Web runtime (or `NEXT_PUBLIC_AUTH_OIDC_*` build) values:

```dotenv
AUTH_OIDC_PROVIDER=custom:authentik
AUTH_OIDC_NAME=Authentik
```

iPhone values, in `ios/Configuration/Local.xcconfig`:

```text
SDT_OIDC_PROVIDER = custom:authentik
SDT_OIDC_NAME = Authentik
```

Set both or neither. With the other methods switched off, the sign-in page shows only the
provider:

<img src="images/oidc-sign-in.png" width="390" alt="Peek sign-in with only Continue with Authentik" />

An OIDC-only deployment needs no SMTP for sign-in: also set
`GOTRUE_EXTERNAL_EMAIL_ENABLED=false`. Parcel emails still need SMTP.

## Email codes

Enable the Email provider with sign-ups, set the Site URL to the production origin, and
allow only real redirect origins.

The app serves a branded template at `/auth-emails/magic-link.html`. It shows the six-digit
`{{ .Token }}` and picks its language from the `locale` user metadata the apps save
(English by default). While auto-confirm is off, new accounts get the *confirmation* email
instead of the magic-link one, so point both at the same template:

```dotenv
GOTRUE_MAILER_TEMPLATES_MAGIC_LINK=https://peek.example.com/auth-emails/magic-link.html
GOTRUE_MAILER_TEMPLATES_CONFIRMATION=https://peek.example.com/auth-emails/magic-link.html
GOTRUE_MAILER_SUBJECTS_MAGIC_LINK={{ if eq .Data.locale "de" }}Dein Anmeldecode für Peek{{ else if eq .Data.locale "fr" }}Ton code de connexion Peek{{ else if eq .Data.locale "it" }}Il tuo codice di accesso a Peek{{ else if eq .Data.locale "es" }}Tu código de acceso a Peek{{ else if eq .Data.locale "pt" }}O teu código de acesso ao Peek{{ else if eq .Data.locale "pt-br" }}Seu código de acesso ao Peek{{ else if eq .Data.locale "pl" }}Twój kod logowania do Peek{{ else if eq .Data.locale "ru" }}Ваш код для входа в Peek{{ else if eq .Data.locale "zh" }}你的 Peek 登录验证码{{ else if eq .Data.locale "uk" }}Ваш код для входу в Peek{{ else }}Your Peek sign-in code{{ end }}
GOTRUE_MAILER_SUBJECTS_CONFIRMATION=<same value as GOTRUE_MAILER_SUBJECTS_MAGIC_LINK>
```

Auth caches the template and keeps the last good copy if a later fetch fails. The UI calls
`signInWithOtp` then `verifyOtp` (type `email`). It never uses magic-link callbacks.

On an iPhone, a reader who came from ChatGPT (its referrer or `utm_source`, remembered for the tab) gets the
emailed code first and Google and Apple below it: ChatGPT opens links in a browser of its own, which often
loses the way back from a provider, while a code never leaves the page. They leave ChatGPT to read the email,
so the browser keeps the address for as long as the code works: the page they come back to shows the field for
the code, and a parcel's page opens its sign-in sheet again
([`codeFirst.ts`](../src/lib/codeFirst.ts)). Everyone else has Google and Apple first.

**Use your own SMTP before enabling email-code sign-ups.** Supabase's default sender only reaches team
addresses and is heavily rate-limited. Any SMTP service works. Use a dedicated sender
address, publish SPF, DKIM and DMARC, and turn off link tracking.

Limits count a visitor's network: an IPv4 address, or an IPv6 /64, since a line is given
a whole /64. Run [ops/kong/auth-limits.lua](../ops/kong/auth-limits.lua) as a Kong
`post-function` in the access phase of the `auth-v1` and `auth-v1-open` services. It
reads the network from `CF-Connecting-IP`, so Cloudflare must be the only way in. It passes
the network on in `X-Client-Network`, and caps the emails each network can ask for every
5 minutes, hour and day. Set `GOTRUE_RATE_LIMIT_HEADER=X-Client-Network` so Auth's own
limits, such as code checks, count networks too. Without that header Auth limits no
network: it only waits a minute between emails to the same inbox and caps all emails at
`GOTRUE_RATE_LIMIT_EMAIL_SENT` an hour (30 by default), which one sender can spend. Set
`GOTRUE_MAILER_OTP_EXP=1800` so a code lasts 30 minutes. The clients send no CAPTCHA
token, so leave Auth's CAPTCHA off.

The same function refuses Auth's password sign-up (`/auth/v1/signup`), for every caller,
with Auth's own `signup_disabled` answer. Accounts start from an email code, Google, Apple
or OIDC, and Auth has no setting that closes password sign-up alone:
`GOTRUE_DISABLE_SIGNUP` also stops those first sign-ins.

Auth takes any address shaped like one, such as one that starts with a dot or whose domain has
no ending, and then fails to send to it: the reader reads that codes can't be sent right now, not
that the address is wrong. Set `GOTRUE_MAILER_EMAIL_VALIDATION_EXTENDED=true` so Auth checks an
address before each email, and answers `email_address_invalid`, which the web and the apps show as
"Enter a valid email address." (`error.invalidEmail`). It refuses what a mailer can't read, a domain
the DNS doesn't know, domains kept for examples or private networks (`example.com`, `.local`), a few
others by name (typos such as `gamil.com`, but also `email.com`, which has real mailboxes), and Gmail
names under six letters. When the DNS doesn't answer, the address passes.
Leave it off on a server whose readers have addresses on a private domain, such as `.local`.

When Auth cannot send the code ("Error sending … email", such as when the SMTP service's
allowance is used up), the web and the apps say the code can't be sent right now and offer
Google or Apple sign-in, or a later try (`auth.sendUnavailable`); an address Auth refuses keeps its
own message. The server reports these failures to Sentry
([OBSERVABILITY.md](OBSERVABILITY.md)).

The other way round, a failed Apple or Google sign-in in the apps says to try again or sign in
with email (`auth.providerFailed`). That includes one Auth took but the app then dropped, and
one the keychain didn't keep. No connection, maintenance, another Apple Account and a refusal
in Auth's own words keep their own message. Closing the sheet says nothing.

## Google

Create a **Web application** OAuth client. Add the app origin as a JavaScript origin and
the Supabase callback as the redirect URI:

```text
https://supabase.example.com/auth/v1/callback
```

Give the credentials to GoTrue only, never to the app container or the browser:

```dotenv
GOTRUE_EXTERNAL_GOOGLE_ENABLED=true
GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID=google-client-id
GOTRUE_EXTERNAL_GOOGLE_SECRET=server-only-client-secret
GOTRUE_EXTERNAL_GOOGLE_REDIRECT_URI=https://supabase.example.com/auth/v1/callback
```

Set `GOTRUE_SITE_URL` and `GOTRUE_URI_ALLOW_LIST`, restart Auth, and check that
`/auth/v1/settings` lists Google.

## Sign in with Apple

Implemented on web, iOS and Android, off until configured. It needs a paid Apple Developer
membership, because a Personal Team can't enable the capability.

1. Enable **Sign in with Apple** on the app ID `com.plhery.PeekDeliveryTracker` (or yours).
2. Create a Sign in with Apple key and keep the `.p8` outside the repo. Give it to the app
   server so it can revoke Apple's tokens when an account is deleted (below).
3. Configure GoTrue. The iPhone app only needs the bundle ID as an ID-token audience. Keep
   nonce verification on.

   ```env
   GOTRUE_EXTERNAL_APPLE_ENABLED=true
   GOTRUE_EXTERNAL_APPLE_CLIENT_ID=com.plhery.PeekDeliveryTracker
   ```

4. For the web, also create a Services ID (e.g. `com.plhery.PeekDeliveryTracker.web`), with
   your Supabase host as its domain and `https://supabase.example.com/auth/v1/callback` as
   its return URL. List it first in `GOTRUE_EXTERNAL_APPLE_CLIENT_ID`, and set
   `GOTRUE_EXTERNAL_APPLE_SECRET` to a client secret JWT signed with the key (Apple caps
   its lifetime at six months) and `GOTRUE_EXTERNAL_APPLE_REDIRECT_URI` to the callback.
5. Register your email sender with Apple's private relay so Hide My Email addresses
   receive codes.
6. Turn the buttons on:
   - Web: build with `NEXT_PUBLIC_AUTH_APPLE_ENABLED=true`.
   - iOS: set `SDT_APPLE_AUTH_ENABLED = YES` in `Local.xcconfig`, and sign with the paid
     team and a profile that includes `com.apple.developer.applesignin`. The Personal Team
     script turns Apple sign-in off.
   - Android: the same `SDT_APPLE_AUTH_ENABLED = YES` in the release's xcconfig, Google
     Play's and F-Droid's alike. It needs the web's Services ID (step 4) and
     `peekdeliverytracker://auth-callback` among Auth's allowed redirects, as Google does.

The web uses Supabase OAuth with PKCE. iOS uses the native sheet (email scope only) and
exchanges the identity token plus the original nonce with Supabase. Android has no sheet:
it opens the same Supabase OAuth as the web, with PKCE, in a Custom Tab that returns to
`peekdeliverytracker://auth-callback`. Apple gives one user ID to every app and Services ID
of a team, so an Apple Account reaches the same Peek account on all three. Pending friend
invitations survive the redirect.

Production's web client secret lasts 180 days. A daily job on the host checks it with
Apple and, 30 days before it expires, signs a new one with the key in the app server's
environment and recreates `supabase-auth`. Grafana alerts 14 days before it expires or as
soon as Apple refuses it ([OBSERVABILITY.md](OBSERVABILITY.md)).

Every platform shows Google first, then Apple, at the same height, corner radius and title
size. iOS uses Apple's own button and sizes Google's title to match it. The web draws a
custom Apple button with Apple's proportions: the title is 43% of the button's height (less
on a screen too narrow for it on one line), and the logo is the one Apple's web button uses.
Android draws the same: black with white words in light, white with black ones in dark, and
that logo. Google's "G" is its official artwork, in
`public/icons/` and the iPhone asset catalog.

Apple asks apps to revoke its tokens when an account is deleted. Before the iPhone app
deletes an account that has an Apple identity, it signs in with Apple again: that refreshes
the session for the ten-minute rule, and refuses another Apple Account. It sends the
one-time authorization code with the deletion. The server trades the code for Apple's
tokens and revokes them, then deletes the account; a failed revocation is logged as
`apple_sign_in_revocation` and doesn't stop the deletion. The server needs the key for
that:

```env
APPLE_SIGN_IN_TEAM_ID=ABCDE12345
APPLE_SIGN_IN_KEY_ID=KEY1234567
APPLE_SIGN_IN_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----
APPLE_SIGN_IN_CLIENT_ID=com.plhery.PeekDeliveryTracker
```

An account deleted on the web or on Android isn't revoked with Apple: Supabase doesn't keep
Apple's tokens.

## Sessions

The client keeps the Supabase session and refreshes the short-lived access token. Sessions
don't expire by default, so users stay signed in until they sign out or delete their
account. Keep the access-token lifetime short (about an hour); refresh tokens carry the
long session. If you enable time-box or inactivity limits, use at least 30 days.

On the web only Auth's own word ends a session it can't renew: a refusal with an error code.
Auth out of reach, a limit reached, several renewals at once and an error page of the gateway
keep the reader signed in, and the page asks again.

What outlasts the session needs a sign-in from the last ten minutes: deleting the account,
making a personal token and allowing an assistant. The server asks Auth about the token
afresh, not from its cache, and reads when the session signed in from the token. An older
sign-in gets `401` with `code: recent_sign_in`; a session Auth refuses gets a plain `401`.

The web keeps the session for `recent_sign_in` and doesn't refresh it, since a refreshed
token keeps its sign-in time. It asks for a sign-in in place, with the site's ways to sign
in, then makes the token or allows the assistant; a deletion shows its confirmation again.
Before a provider takes the page away, the tab's session storage notes the action and what
was typed, and the page opens there again on the way back. When another account signs in
instead, nothing is done for it: Settings say so, and the consent page shows the request to
that account. The iPhone and Android apps answer any `401` alike: one refresh, then sign-out if the
new token gets a `401` too. They also sign out when Auth refuses the refresh with its own error code,
never for the gateway's `401` or a firewall's `403`, which have none.

Signing out ends the session in every tab of the browser: its id is noted beside the saved session,
and no tab reads or saves that session again, a refresh under way included.

The browser saves the session under `sb-<first label of the Supabase host>-auth-token`, or under
the key a saved sign-in already uses. So Supabase can move to another host without signing
anyone out:

1. Serve the new host next to the old one. Installed apps keep calling the address they were
   built with, so the old host keeps answering.
2. Add `https://<new host>/auth/v1/callback` to each provider's redirect URIs, then point the
   provider redirect values in GoTrue (`GOTRUE_EXTERNAL_*_REDIRECT_URI`) at it. A provider
   can keep the old callback, which works as long as the old host answers.
3. Build the web and the apps with the new URL. A page's CSP comes with the page, and the
   home-screen app keeps its page and scripts from one build, so pages still on the previous
   build keep reaching the old host.

## Review account

An assistant directory's reviewers sign in to test the connector, without the account's
inbox. `REVIEW_ACCOUNT_EMAIL` names one account they sign in to with a password: on the page
where an assistant asks to connect, typing that address asks for its password instead of
sending a code. The page knows the address only by its SHA-256 digest. No other page and no
other address offer a password.

Supabase Auth takes a password for any account that has one
(`/token?grant_type=password`, on with the Email provider). No other account has one that
anyone knows: the gateway refuses password sign-up (Email codes, above), an account made
with Google or Apple starts without one, and Auth gives one made with a code a random
password it tells no one. Auth's token limit (`GOTRUE_RATE_LIMIT_TOKEN_REFRESH`) counts
these sign-ins per network, through `X-Client-Network`, as its verify limit counts code
checks. A password sign-in counts as a recent sign-in.

1. Sign in to Peek once with a code, at an address you own and keep for reviewers, and add
   a few parcels.
2. Set its password:
   `SUPABASE_URL=https://supabase.example.com npm run review-password -- review@example.com`.
   It asks for the service role key, unless `SUPABASE_SERVICE_ROLE_KEY` is set, then for the
   password, at least 8 characters, at prompts that don't show them. Auth ends the
   account's sessions. Run it again to change the password.
3. Set `REVIEW_ACCOUNT_EMAIL` on the app.

Without `REVIEW_ACCOUNT_EMAIL`, the page asks no one for a password, but Auth still takes
the account's password until it changes or the account is deleted.

`REVIEW_DEMO_ACCOUNTS` lists accounts by id, the review account among them, that may hold
demo parcels: a number shaped `TEST`, a scenario and two to six digits, such as `TESTOUT01`.
Each scenario ([reviewDemo.ts](../src/server/reviewDemo.ts)) has a carrier and scans timed
back from the current hour, so a parcel due today stays due today. Peek never checks one;
adding one charges no allowance and asks no carrier, and the apps and assistants read its
scans as any other. In any other account the same number is any unknown number. Delete the
demo parcels before taking an account off the list.

## Checklist

1. Request a code for a non-team address; the branded email arrives once.
2. Sign in, reload, reopen the installed PWA and relaunch the iPhone app.
3. A second account can't see, refresh, archive, export or get notifications for the first
   account's parcels.
4. After sign-out, private API calls return `401`.
5. Export data, then delete a disposable account. With a sign-in older than ten minutes,
   Settings ask to sign in again in place, then for the confirmation once more.
6. For Apple: first and repeat sign-in, Hide My Email, cancel, sign-out, and returning to a
   pending invitation, on both platforms.
7. A password sign-up (`POST /auth/v1/signup` with the publishable key) answers `422`
   `signup_disabled`.

References: Supabase [email OTP](https://supabase.com/docs/guides/auth/auth-email-passwordless),
[templates](https://supabase.com/docs/guides/auth/auth-email-templates),
[SMTP](https://supabase.com/docs/guides/auth/auth-smtp),
[sessions](https://supabase.com/docs/guides/auth/sessions),
[Apple](https://supabase.com/docs/guides/auth/social-login/auth-apple); Apple
[web configuration](https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web/).
