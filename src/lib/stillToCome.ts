/**
 * Thrown while a page draws, for code it can't draw this part without: React holds the page back, with what stands in
 * its `Suspense` boundary's place, and draws it again once `arrival` settles, as it does for a promise.
 */
export class StillToCome extends Error {
  constructor(what: string, private readonly arrival: Promise<unknown>, private readonly fetchIt: () => void) {
    super(what);
    this.name = 'StillToCome';
  }

  then(come: () => void, failed?: () => void): void {
    this.fetchIt();
    this.arrival.then(come, failed);
  }
}
