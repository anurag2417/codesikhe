/// <reference lib="webworker" />
import type { WorkerRequest, WorkerResponse } from './protocol';
import { MAX_OUTPUT_BYTES } from './protocol';
import { buildPythonWrapper } from './wrappers/pythonWrapper';

const PYODIDE_VERSION = '0.28.3';
const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Pyodide = any;

let pyodide: Pyodide | null = null;

function post(msg: WorkerResponse): void {
    (self as unknown as Worker).postMessage(msg);
}

async function init(): Promise<void> {
    try {
        const mod = await import(/* @vite-ignore */ `${PYODIDE_INDEX_URL}pyodide.mjs`);
        pyodide = await mod.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
        post({ type: 'ready' });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        post({ type: 'init-error', message });
    }
}

async function run(
    id: string,
    userCode: string,
    stdin: string,
    _timeLimitMs: number,
): Promise<void> {
    if (!pyodide) {
        post({ type: 'run-error', id, message: 'Pyodide is not initialized' });
        return;
    }

    const wrapped = buildPythonWrapper(userCode, stdin);
    const start = performance.now();

    try {
        await pyodide.runPythonAsync(wrapped);

        const resultProxy = pyodide.globals.get('__run_user_code__')();
        const jsResult = resultProxy.toJs ? resultProxy.toJs() : resultProxy;
        resultProxy.destroy?.();

        const [status, stdout, stderr] = jsResult as [string, string, string];
        const timeMs = Math.round(performance.now() - start);
        const mapped = mapPythonStatus(status);

        post({
            type: 'result',
            id,
            result: {
                status: mapped,
                stdout: truncate(stdout ?? '', MAX_OUTPUT_BYTES),
                stderr: truncate(stderr ?? '', MAX_OUTPUT_BYTES),
                timeMs,
                errorMessage: mapped === 'runtime_error' ? (stderr ?? '').trim() : undefined,
            },
        });

        resetPythonState();
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        post({ type: 'run-error', id, message });
    }
}

function mapPythonStatus(s: string): 'ok' | 'runtime_error' | 'compile_error' | 'timeout' {
    switch (s) {
        case 'ok':
            return 'ok';
        case 'syntax_error':
            return 'compile_error';
        case 'runtime_error':
        case 'output_limit':
        default:
            return 'runtime_error';
    }
}

function truncate(s: string, maxBytes: number): string {
    if (s.length <= maxBytes) return s;
    return s.slice(0, maxBytes) + '\n[output truncated]';
}

function resetPythonState(): void {
    if (!pyodide) return;
    try {
        pyodide.runPython(`
import sys
sys.stdin = sys.__stdin__
sys.stdout = sys.__stdout__
sys.stderr = sys.__stderr__
`);
    } catch {
        // Best effort.
    }
}

self.addEventListener('message', (ev: MessageEvent<WorkerRequest>) => {
    const msg = ev.data;
    if (msg.type === 'init') {
        void init();
    } else if (msg.type === 'run') {
        void run(msg.id, msg.code, msg.stdin, msg.timeLimitMs);
    }
});
