type AbortSignalHolder = { any?: typeof AbortSignal.any };

/**
 * `AbortSignal.any`, which gives a request's time limit and its page's own cancellation as one signal, came with
 * Safari 17.4, Chrome 116 and Firefox 124. An older browser, such as an iPhone kept on iOS 16 or a Windows 7 computer's
 * Firefox, gets a stand-in: without one, no request would leave the page.
 */
export function standInForAbortSignalAny(holder: AbortSignalHolder = AbortSignal): void {
  if (typeof holder.any === 'function') return;
  holder.any = (signals) => {
    const sources = [...signals];
    const joined = new AbortController();
    const stop = () => {
      const source = sources.find(({ aborted }) => aborted);
      if (!source) return;
      for (const each of sources) each.removeEventListener('abort', stop);
      joined.abort(source.reason);
    };
    for (const each of sources) each.addEventListener('abort', stop);
    stop();
    return joined.signal;
  };
}
