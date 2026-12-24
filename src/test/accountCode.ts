// A test that draws the account's screens at once imports this file: their code and the demo's are in hand, as on a page
// that opens on them.
import * as account from '../AccountApplication';
import { accountCode } from '../accountCode';
import { demoCode } from '../store/demoCode';
import * as demo from '../store/demoRepo';

accountCode.provide(account);
demoCode.provide(demo);
