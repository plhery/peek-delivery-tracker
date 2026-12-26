import { afterEach, describe, expect, it, vi } from 'vitest';
import { DOOR_FIELD_ID } from '../../lib/carrierHandoffConfig';

// The door's code stands in here: what matters is when it is asked for, and what waits for it.
const fetching: { asked: number; arrive: () => void; fail: (error: Error) => void } = { asked: 0, arrive: () => undefined, fail: () => undefined };

/** The page's own code running on a page as it stands, with the door's code fetched when the test says. */
async function pageCodeRuns() {
  vi.resetModules();
  fetching.asked = 0;
  vi.doMock('./doorWorks', async () => {
    fetching.asked += 1;
    await new Promise<void>((resolve, reject) => { fetching.arrive = resolve; fetching.fail = reject; });
    return { works: true };
  });
  return import('./doorCode');
}
const moments = () => new Promise((resolve) => setTimeout(resolve, 20));

/** The door as the server draws it at the landing. */
function drawnDoor() {
  const field = document.createElement('textarea');
  field.id = DOOR_FIELD_ID;
  document.body.append(field);
}

afterEach(() => {
  delete document.documentElement.dataset.entry;
  document.body.replaceChildren();
  vi.doUnmock('./doorWorks');
});

describe('doorCode', () => {
  it('is asked for as soon as the page’s code runs at the landing, on a first visit and with parcels on the device', async () => {
    drawnDoor();
    const { doorCode } = await pageCodeRuns();
    await vi.waitFor(() => expect(fetching.asked).toBe(1));
    fetching.arrive();
    await vi.waitFor(() => expect(doorCode.read()).toMatchObject({ works: true }));

    document.body.replaceChildren();
    document.documentElement.dataset.entry = 'device';
    await pageCodeRuns();
    await vi.waitFor(() => expect(fetching.asked).toBe(1));
  });

  it('waits for the door to be live where a saved sign-in opens instead, and on a page drawn without the door', async () => {
    drawnDoor();
    for (const hint of ['app', 'account']) {
      document.documentElement.dataset.entry = hint;
      await pageCodeRuns();
      await moments();
      expect(fetching.asked).toBe(0);
    }
    delete document.documentElement.dataset.entry;
    document.body.replaceChildren();
    await pageCodeRuns();
    await moments();
    expect(fetching.asked).toBe(0);
  });
});

describe('afterDoor', () => {
  it('fetches once the door’s code has come, or failed to', async () => {
    drawnDoor();
    const { afterDoor } = await pageCodeRuns();
    const map = vi.fn(async () => 'map');
    const fetched = afterDoor(map);
    await vi.waitFor(() => expect(fetching.asked).toBe(1));
    await moments();
    expect(map).not.toHaveBeenCalled();
    fetching.arrive();
    await expect(fetched).resolves.toBe('map');

    const again = await pageCodeRuns();
    const story = vi.fn(async () => 'story');
    const told = again.afterDoor(story);
    await vi.waitFor(() => expect(fetching.asked).toBe(1));
    fetching.fail(new Error('offline'));
    await expect(told).resolves.toBe('story');
  });

  it('fetches at once where nothing asked for the door’s code', async () => {
    const { afterDoor } = await pageCodeRuns();
    const map = vi.fn(async () => 'map');
    await expect(afterDoor(map)).resolves.toBe('map');
    expect(fetching.asked).toBe(0);
  });
});
