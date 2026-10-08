import type { RunResult } from '@codesikhe/shared';

/**
 * Messages the main thread sends to a worker.
 */
export type WorkerRequest =
    | { type: 'init' }
    | {
          type: 'run';
          id: string;
          code: string;
          stdin: string;
          timeLimitMs: number;
      };

/**
 * Messages the worker sends back to the main thread.
 */
export type WorkerResponse =
    | { type: 'ready' }
    | { type: 'init-error'; message: string }
    | {
          type: 'result';
          id: string;
          result: RunResult;
      }
    | {
          type: 'run-error';
          id: string;
          message: string;
      };

/**
 * Max bytes we'll accept as program output. Prevents a runaway
 * `while True: print("x")` from OOMing the tab. Per PLAN.md §5.
 */
export const MAX_OUTPUT_BYTES = 1024 * 1024; // 1 MB

/**
 * Extra grace beyond the problem's time limit before we hard-kill the worker.
 * Pyodide startup can be a few hundred ms; we don't want that counted against
 * the user.
 */
export const RUN_TIMEOUT_GRACE_MS = 3000;
