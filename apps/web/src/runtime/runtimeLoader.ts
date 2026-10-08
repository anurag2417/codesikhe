import { runnerClient, type RuntimeLanguage } from './runnerClient';

/**
 * Preload both language runtimes on browser idle time.
 *
 * Loading Pyodide (~6 MB) and ruby.wasm (~10 MB) at page load would delay
 * first paint. Scheduling the preloads during idle means the UI is
 * interactive immediately, and the runtimes are usually warm by the time
 * the user clicks Run for the first time.
 *
 * Failures here are silent for the user — they'll see a clear error only
 * when they click Run. We still log to the console for debugging.
 */
export function preloadRuntimes(): void {
    if (typeof window === 'undefined') return;

    const langs: RuntimeLanguage[] = ['PYTHON', 'RUBY'];

    const schedule: (cb: () => void) => void =
        'requestIdleCallback' in window
            ? (cb) => {
                  (
                      window as unknown as {
                          requestIdleCallback: (
                              cb: () => void,
                              opts?: { timeout: number },
                          ) => number;
                      }
                  ).requestIdleCallback(cb);
              }
            : (cb) => {
                  window.setTimeout(cb, 2000);
              };

    for (const lang of langs) {
        schedule(() => {
            void runnerClient.ensureReady(lang).catch((err) => {
                console.error(`[runtimeLoader] failed to preload ${lang}`, err);
            });
        });
    }
}
