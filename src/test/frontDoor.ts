// A test that draws the front door through the app imports this file: its code is in hand, as on the landing.
import * as door from '../peek/FrontDoor';
import { frontDoorCode } from '../peek/frontDoorCode';

frontDoorCode.provide(door);
