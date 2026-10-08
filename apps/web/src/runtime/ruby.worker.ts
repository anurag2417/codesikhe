/// <reference lib="webworker" />
import type { WorkerRequest, WorkerResponse } from './protocol';
import { MAX_OUTPUT_BYTES } from './protocol';
import { buildRubyWrapper } from './wrappers/rubyWrapper';

const RUBY_PKG_VERSION = '2.10.1';
const RUBY_VERSION = '3.3';
const RUBY_WASM_URL = `https://cdn.jsdelivr.net/npm/@ruby/${RUBY_VERSION}-wasm-wasi@${RUBY_PKG_VERSION}/dist/ruby+stdlib.wasm`;

interface RubyVMInstance {
    eval: (code: string) => unknown;
    evalAsync?: (code: string) => Promise<unknown>;
}

let vm: RubyVMInstance | null = null;

function post(msg: WorkerResponse): void {
    (self as unknown as Worker).postMessage(msg);
}

async function init(): Promise<void> {
    try {
        const coreMod = await import('@ruby/wasm-wasi/dist/browser');
        const { DefaultRubyVM } = coreMod;

        const response = await fetch(RUBY_WASM_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch ruby.wasm: ${response.status} ${response.statusText}`);
        }
        const buffer = await response.arrayBuffer();
        const module = await WebAssembly.compile(buffer);

        const { vm: rubyVM } = await DefaultRubyVM(module, { consolePrint: false });
        vm = rubyVM as unknown as RubyVMInstance;

        post({ type: 'ready' });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        post({ type: 'init-error', message });
    }
}

async function run(id: string, userCode: string, stdin: string): Promise<void> {
    if (!vm) {
        post({ type: 'run-error', id, message: 'ruby.wasm is not initialized' });
        return;
    }

    const wrapped = buildRubyWrapper(userCode, stdin);
    const start = performance.now();

    try {
        const raw = vm.eval(wrapped + '\n__codesikhe_run_user_code__');
        const jsonString = String(raw);
        const timeMs = Math.round(performance.now() - start);

        let parsed: { status: string; stdout: string; stderr: string };
        try {
            parsed = JSON.parse(jsonString) as typeof parsed;
        } catch {
            post({
                type: 'result',
                id,
                result: {
                    status: 'runtime_error',
                    stdout: '',
                    stderr: `Could not parse Ruby result: ${jsonString.slice(0, 200)}`,
                    timeMs,
                    errorMessage: 'Wrapper returned invalid JSON',
                },
            });
            return;
        }

        const mapped = mapRubyStatus(parsed.status);

        post({
            type: 'result',
            id,
            result: {
                status: mapped,
                stdout: truncate(parsed.stdout ?? '', MAX_OUTPUT_BYTES),
                stderr: truncate(parsed.stderr ?? '', MAX_OUTPUT_BYTES),
                timeMs,
                errorMessage: mapped === 'runtime_error' ? (parsed.stderr ?? '').trim() : undefined,
            },
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        post({ type: 'run-error', id, message });
    }
}

function mapRubyStatus(s: string): 'ok' | 'runtime_error' | 'compile_error' | 'timeout' {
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

self.addEventListener('message', (ev: MessageEvent<WorkerRequest>) => {
    const msg = ev.data;
    if (msg.type === 'init') {
        void init();
    } else if (msg.type === 'run') {
        void run(msg.id, msg.code, msg.stdin);
    }
});
