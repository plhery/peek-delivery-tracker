import { CARRIER_HANDOFF_MAX_AGE_MS, CARRIER_HANDOFF_STORAGE_KEY, DOOR_FIELD_ID } from './carrierHandoffConfig';

/**
 * Marks the document while the text in the landing's field is to be looked up and what reads numbers is not here yet:
 * a carrier's page handed it over, or Track or Enter was pressed. The stylesheet draws the lookup's wait by it
 * (FrontDoor.css), from the first paint. Its value says whether the text is a number, which shows in the label's letters.
 */
export const DOOR_WAIT_ATTRIBUTE = 'data-door-wait';
export type DoorWait = 'number' | 'text';
/** A short text with a digit, and neither a word nor anything else a number is not written with. */
export const DOOR_WAIT_NUMBER = /^(?=.*\d)(?!(.* )?[a-z]{3,}( |$))[\w .-]{1,48}$/i;

/**
 * What the landing's field does until the page is live, as a fixed script right behind it which the site's content policy
 * allows by its hash. What a page's box handed over shows in the field, with its wait: an empty field would look as if
 * it was lost. Enter and Track wait too, for the page to go on by itself, until the text is changed; without a text they
 * lead to the field. An event React has answered comes here with its default prevented, and is left alone.
 */
export const DOOR_BOOTSTRAP = `(function(){var r=document.documentElement,f=document.getElementById('${DOOR_FIELD_ID}');if(!f)return;function wait(){r.setAttribute('${DOOR_WAIT_ATTRIBUTE}',${DOOR_WAIT_NUMBER}.test(f.value.trim())?'number':'text')}try{var n=JSON.parse(sessionStorage.getItem('${CARRIER_HANDOFF_STORAGE_KEY}'));if(n&&!f.value&&!n.pick&&typeof n.text==='string'&&n.text.trim()&&Date.now()-n.at<${CARRIER_HANDOFF_MAX_AGE_MS}){f.value=n.text;wait()}}catch(x){}addEventListener('keydown',function(e){if(e.target!==f||e.defaultPrevented||e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229)return;e.preventDefault();f.form.requestSubmit()});addEventListener('submit',function(e){if(e.target!==f.form||e.defaultPrevented)return;e.preventDefault();if(!f.value.trim()){f.focus();return}wait();if(matchMedia('(pointer: coarse)').matches)f.blur()});addEventListener('input',function(e){if(e.target===f)r.removeAttribute('${DOOR_WAIT_ATTRIBUTE}')})})()`;
