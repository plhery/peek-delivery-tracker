// The stylesheets of all the application's screens, in the order their rules were written against. The browser draws a page
// only once the stylesheets its HTML names are in, so an address names those of what it draws first (`cascade.door.ts`,
// `cascade.parcel.ts`), and code fetched later brings this whole list, of which the browser fetches what it lacks: a
// screen finds its styles in place, and in this order. Only a parcel's address has its page's stylesheet before the
// landing's; neither styles what the other draws. A rule goes in the stylesheet of the page that first draws with it, a
// new screen's stylesheet at the end of this list.
import './cascade.door';
import './cascade.parcel';
import './components/Screens.css';
import './components/Deliveries.css';
import './components/CarrierPickerSheet.css';
import './components/AddParcelSheet.css';
import './components/Settings.css';
import './components/NotificationPrompt.css';
import './components/map/Pip.module.css';
import './components/map/map.module.css';
import './components/ParcelMap.css';
import './components/ParcelDetail.css';
import './peek/parcel/Sheets.css';
import './components/Refresh.css';
import './components/Friends.css';
import './components/Arrival.css';
import './peek/parcel/BringAlong.css';
import './peek/lookup/Answers.css';
import './peek/parcel/Around.css';
import './peek/parcel/Feedback.css';
import './components/note/NoteMark.css';
import './components/SearchMark.css';
import './components/note/ParcelNote.css';
import './components/passport/passport.css';
import './components/shopLink/shopWaits.css';
import './components/orders/orders.css';
import './components/FriendPassports.css';
import './components/CarrierQuestion.css';
