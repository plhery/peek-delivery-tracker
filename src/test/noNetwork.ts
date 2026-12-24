import dns from 'node:dns';
import { isIP } from 'node:net';

/**
 * Server tests reach no server but the machine's own: any other name is not found, at once. A request a test forgot to
 * answer itself failed after a real lookup of its made-up name, 40 ms or more on GitHub's runners, and a test that
 * makes a hundred of them ran out of time.
 */
const lookup = dns.lookup;
dns.lookup = ((hostname: string, ...rest: unknown[]) => {
  if (hostname === 'localhost' || isIP(hostname)) return Reflect.apply(lookup, dns, [hostname, ...rest]);
  const answer = rest.at(-1) as (error: NodeJS.ErrnoException) => void;
  queueMicrotask(() => answer(Object.assign(new Error(`getaddrinfo ENOTFOUND ${hostname}`), { code: 'ENOTFOUND', syscall: 'getaddrinfo', hostname })));
}) as typeof dns.lookup;
