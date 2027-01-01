import { standInForAbortSignalAny } from './src/lib/abortSignalStandIn';
import { endStoredDemo } from './src/lib/entryHintConfig';
import { watchBrowserErrors } from './src/lib/errorReports';
import { watchTravel } from './src/lib/inPlace';
import { holdInstallPrompt } from './src/lib/installPrompt';
import { toleratePageTranslation } from './src/lib/pageTranslation';
import { standInForPerformance } from './src/lib/performanceStandIn';
import { holdMove } from './src/peek/moveAddress';
import { holdTrackLink } from './src/peek/trackAddress';

// Before the router reads the address: a move's owner keys never reach it, nor a link's tracking number.
if (holdMove() || holdTrackLink()) endStoredDemo();

// Before the router listens for Back and Forward itself.
watchTravel();
// Before React loads: its scheduler reads `performance` as it starts.
standInForPerformance();
// Before the first request, which goes out with a time limit and its page's cancellation in one signal.
standInForAbortSignalAny();
// Runs before the app renders, so an error its first render throws is reported too.
if (process.env.NODE_ENV === 'production') watchBrowserErrors();
toleratePageTranslation();
// Before the browser offers to install the app, which it does once a page: the page's own offer shows it.
holdInstallPrompt();
