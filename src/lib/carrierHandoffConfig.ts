/** Where this tab's session storage holds what a page's box hands to the landing (`carrierHandoff`). */
export const CARRIER_HANDOFF_STORAGE_KEY = 'sdt.peek.carrierHandoff.v1'; // gitleaks:allow -- sessionStorage name, not a credential
/** The most the landing's field is handed, as from the share sheet. */
export const CARRIER_HANDOFF_MAX_LENGTH = 10_000;
/** A note this old was left by a landing that never opened: it is not looked up on a later visit. */
export const CARRIER_HANDOFF_MAX_AGE_MS = 10 * 60_000;

/** The landing's field, as the server draws it. */
export const DOOR_FIELD_ID = 'door-tracking';

/**
 * What a page's box does until the page is live, as a fixed script above it which the site's content policy allows by its
 * hash: Enter tracks, and what was typed is noted for the landing, which would open with its field empty. The box's form
 * names the page's carrier in `data-handoff`. An event React has answered comes here with its default prevented, and is
 * left alone.
 */
export const CARRIER_HANDOFF_BOOTSTRAP = `(function(){function box(e){var f=e.target.form||e.target;return!e.defaultPrevented&&f.hasAttribute&&f.hasAttribute('data-handoff')?f:null}addEventListener('keydown',function(e){if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229||e.target.tagName!=='TEXTAREA')return;var f=box(e);if(f){e.preventDefault();f.requestSubmit()}});addEventListener('submit',function(e){var f=box(e);if(!f)return;var i=f.querySelector('textarea'),t=i.value.trim();if(!t){e.preventDefault();i.focus();return}try{sessionStorage.setItem('${CARRIER_HANDOFF_STORAGE_KEY}',JSON.stringify({text:t.slice(0,${CARRIER_HANDOFF_MAX_LENGTH}),at:Date.now(),carrier:f.getAttribute('data-handoff')||void 0}))}catch(x){}})})()`;

/**
 * Shows what a page's box handed over in the landing's field, as a fixed script below it: the landing looks it up once
 * what reads numbers is here, some seconds on a slow connection, and an empty field would look as if it was lost.
 */
export const CARRIER_HANDOFF_SHOWN = `(function(){try{var n=JSON.parse(sessionStorage.getItem('${CARRIER_HANDOFF_STORAGE_KEY}')),f=document.getElementById('${DOOR_FIELD_ID}');if(n&&f&&!f.value&&!n.pick&&typeof n.text==='string'&&Date.now()-n.at<${CARRIER_HANDOFF_MAX_AGE_MS})f.value=n.text}catch(x){}})()`;
