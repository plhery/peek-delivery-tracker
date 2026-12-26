import { CODE_RELOAD_CAUSE_KEY, CODE_RELOAD_EVERY_MS, CODE_RELOAD_KEY } from './codeReloads';

/** How long to wait before asking again whether the server answers, and how often. */
const ASK_AGAIN_MS = 3_000;
const ASKS = 40;

/**
 * The scripts and style sheets the server writes into a page are asked for once. When the connection drops while they
 * come, the page stays as it was drawn, with none of its buttons working, and React, which would say so, never starts.
 * So before any other script, this one listens for a file that did not come, and loads the page again once the server
 * answers: never before, so what can be read stays, and at most once a minute, as `reloadForNewCode` does. Files that
 * come later are the page's own to ask for again (laterCode.ts). A style sheet holds this script back, so one that
 * failed before it ran is looked for.
 */
export const STARTING_CODE_BOOTSTRAP = `(function(){var asked=0,missing=0;function again(){missing=1;if(navigator.onLine===false){addEventListener('online',again,{once:true});return}if(asked++<${ASKS})fetch('/health/live',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;var n=Date.now();if(n-(Number(sessionStorage.getItem('${CODE_RELOAD_KEY}'))||0)<${CODE_RELOAD_EVERY_MS})return;sessionStorage.setItem('${CODE_RELOAD_KEY}',n);sessionStorage.setItem('${CODE_RELOAD_CAUSE_KEY}',n+' start');location.reload()}).catch(function(){setTimeout(again,${ASK_AGAIN_MS})})}function first(e){return e.matches&&e.matches('script[async][src^="/_next/"],link[rel=stylesheet][data-precedence][href^="/_next/"]')}addEventListener('error',function(e){if(!missing&&first(e.target))again()},true);document.querySelectorAll('link[rel=stylesheet]').forEach(function(l){if(!missing&&first(l)&&!l.sheet)again()})})();`;
