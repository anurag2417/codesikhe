import type { RunResult } from '@codesikhe/shared';
import type { WorkerRequest, WorkerResponse } from './protocol';
import { RUN_TIMEOUT_GRACE_MS } from './protocol';

export type RuntimeLanguage = 'PYTHON' | 'RUBY';

interface PendingRun {
    id: string;
    resolve: (r: RunResult) => void;
    timer: number;
    startedAt: number;
}

const INIT_TIMEOUT_MS = 60_000;

class RunnerClient {
    private workers = new Map<RuntimeLanguage, Worker>();
    private readyPromises = new Map<RuntimeLanguage, Promise<void>>();
    private pending = new Map<string, PendingRun>();
    private nextId = 0;

    private workerFactory: Record<RuntimeLanguage, () => Worker> = {
        PYTHON: () => {
            return new Worker(new URL('./python.worker.ts', import.meta.url), {
                type: 'module',
                name: 'codesikhe-python',
            });
        },
        RUBY: () => {
            return new Worker(new URL('./ruby.worker.ts', import.meta.url), {
                type: 'module',
                name: 'codesikhe-ruby',
            });
        },
    };

    ensureReady(lang: RuntimeLanguage): Promise<void> {
        const existing = this.readyPromises.get(lang);
        if (existing) return existing;

        const promise = new Promise<void>((resolve, reject) => {
            let worker: Worker;
            try {
                worker = this.workerFactory[lang]();
            } catch (err) {
                reject(err instanceof Error ? err : new Error(String(err)));
                return;
            }

            this.workers.set(lang, worker);

            const initTimer = window.setTimeout(() => {
                worker.terminate();
                this.workers.delete(lang);
                this.readyPromises.delete(lang);
                reject(
                    new Error(
                        `${lang} runtime did not become ready in ${INIT_TIMEOUT_MS / 1000}s.`,
                    ),
                );
            }, INIT_TIMEOUT_MS);

            // Single handler for the worker's lifetime. Never removed until terminate.
            const onMessage = (ev: MessageEvent<WorkerResponse>): void => {
                const msg = ev.data;

                if (msg.type === 'ready') {
                    window.clearTimeout(initTimer);
                    resolve();
                    return;
                }

                if (msg.type === 'init-error') {
                    window.clearTimeout(initTimer);
                    this.workers.delete(lang);
                    this.readyPromises.delete(lang);
                    reject(new Error(`Failed to initialize ${lang}: ${msg.message}`));
                    return;
                }

                if (msg.type === 'result') {
                    const pending = this.pending.get(msg.id);
                    if (!pending) {
                        console.warn(`[runnerClient] no pending for id ${msg.id}`);
                        return;
                    }
                    window.clearTimeout(pending.timer);
                    this.pending.delete(msg.id);
                    pending.resolve(msg.result);
                    return;
                }

                if (msg.type === 'run-error') {
                    const pending = this.pending.get(msg.id);
                    if (!pending) {
                        console.warn(`[runnerClient] no pending for id ${msg.id}`);
                        return;
                    }
                    window.clearTimeout(pending.timer);
                    this.pending.delete(msg.id);
                    pending.resolve({
                        status: 'runtime_error',
                        stdout: '',
                        stderr: msg.message,
                        timeMs: Math.round(performance.now() - pending.startedAt),
                        errorMessage: msg.message,
                    });
                    return;
                }
            };

            const onError = (ev: ErrorEvent): void => {
                console.error('[runnerClient] worker error', ev);
                window.clearTimeout(initTimer);
                worker.terminate();
                this.workers.delete(lang);
                this.readyPromises.delete(lang);
                reject(new Error(`Worker error: ${ev.message}`));
            };

            worker.addEventListener('message', onMessage);
            worker.addEventListener('error', onError);
            worker.postMessage({ type: 'init' } satisfies WorkerRequest);
        });

        this.readyPromises.set(lang, promise);
        promise.catch(() => {});
        return promise;
    }

    async run(
        lang: RuntimeLanguage,
        code: string,
        stdin: string,
        timeLimitMs: number,
    ): Promise<RunResult> {
        await this.ensureReady(lang);

        const worker = this.workers.get(lang);
        if (!worker) {
            throw new Error(`${lang} worker is not available`);
        }

        const id = `r${++this.nextId}`;
        const startedAt = performance.now();

        return new Promise<RunResult>((resolve) => {
            const timer = window.setTimeout(() => {
                console.warn(`[runnerClient] run ${id} TIMEOUT`);
                worker.terminate();
                this.workers.delete(lang);
                this.readyPromises.delete(lang);
                const elapsed = Math.round(performance.now() - startedAt);
                this.pending.delete(id);
                resolve({
                    status: 'timeout',
                    stdout: '',
                    stderr: '',
                    timeMs: elapsed,
                });
            }, timeLimitMs + RUN_TIMEOUT_GRACE_MS);

            this.pending.set(id, { id, resolve, timer, startedAt });

            worker.postMessage({
                type: 'run',
                id,
                code,
                stdin,
                timeLimitMs,
            } satisfies WorkerRequest);
        });
    }

    dispose(lang: RuntimeLanguage): void {
        const worker = this.workers.get(lang);
        if (worker) {
            worker.terminate();
            this.workers.delete(lang);
            this.readyPromises.delete(lang);
        }
    }

    disposeAll(): void {
        for (const lang of ['PYTHON', 'RUBY'] as RuntimeLanguage[]) {
            this.dispose(lang);
        }
        this.pending.clear();
    }
}

// ---------------------------------------------------------------------------
// Singleton + HMR lifecycle
// ---------------------------------------------------------------------------

declare global {
    var __codesikhe_runner__: RunnerClient | undefined;
}

if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        globalThis.__codesikhe_runner__?.disposeAll();
        globalThis.__codesikhe_runner__ = undefined;
    });
}

export const runnerClient: RunnerClient = globalThis.__codesikhe_runner__ ?? new RunnerClient();

globalThis.__codesikhe_runner__ = runnerClient;
