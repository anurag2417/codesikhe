import { useEffect, useRef, useState } from 'react';
import type { RunResult } from '@codesikhe/shared';
import { runnerClient, type RuntimeLanguage } from '@/runtime/runnerClient';

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

interface UseRunnerResult {
    runtimeStatus: RuntimeStatus;
    isRunning: boolean;
    result: RunResult | null;
    error: string | null;
    run: (
        language: RuntimeLanguage,
        code: string,
        stdin: string,
        timeLimitMs?: number,
    ) => Promise<void>;
    clearResult: () => void;
}

export function useRunner(): UseRunnerResult {
    const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>('idle');
    const [isRunning, setIsRunning] = useState(false);
    const [result, setResult] = useState<RunResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    async function run(
        language: RuntimeLanguage,
        code: string,
        stdin: string,
        timeLimitMs = 5000,
    ): Promise<void> {
        setError(null);
        setResult(null);
        setIsRunning(true);

        try {
            setRuntimeStatus((s) => (s === 'ready' ? s : 'loading'));
            await runnerClient.ensureReady(language);
            if (!mountedRef.current) return;
            setRuntimeStatus('ready');

            const r = await runnerClient.run(language, code, stdin, timeLimitMs);
            if (!mountedRef.current) return;
            setResult(r);
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            console.error(`[useRunner] run failed`, err);
            if (!mountedRef.current) return;
            setRuntimeStatus('error');
            setError(msg);
        } finally {
            if (mountedRef.current) setIsRunning(false);
        }
    }

    return {
        runtimeStatus,
        isRunning,
        result,
        error,
        run,
        clearResult: () => setResult(null),
    };
}
