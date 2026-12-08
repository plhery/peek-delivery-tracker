// A test that draws the front door imports this file: what reads its field is in hand, as on a page that has fetched it.
import { doorCode } from '../peek/lookup/doorCode';
import * as works from '../peek/lookup/doorWorks';

doorCode.provide(works);
