import 'server-only';

// The package's name, then an underscore and the 13 characters that stand for its publisher.
const familyNamePattern = /^[A-Za-z0-9.-]{3,50}_[0-9a-z]{13}$/;

/**
 * The Windows app allowed to open this site's links: `WINDOWS_APP_PACKAGE_FAMILY_NAME`, the
 * package family name Partner Center's Product identity shows. Null without it, or when it is
 * malformed: no app opens the site's links.
 */
export function windowsAppPackageFamilyName(env: NodeJS.ProcessEnv = process.env): string | null {
  const name = env.WINDOWS_APP_PACKAGE_FAMILY_NAME?.trim();
  return name && familyNamePattern.test(name) ? name : null;
}

/**
 * The file Windows reads from `/.well-known/windows-app-web-link` before it opens this site's
 * links in an app whose package claims the host: parcel links and invitations, as on the
 * iPhone. The rest of the site stays in the browser.
 */
export function windowsAppWebLink(env: NodeJS.ProcessEnv = process.env) {
  const packageFamilyName = windowsAppPackageFamilyName(env);
  if (!packageFamilyName) return null;
  return [{ packageFamilyName, paths: ['/p/*', '/i/*', '/invite'] }];
}
