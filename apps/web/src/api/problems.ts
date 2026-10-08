import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
    ProblemSummary,
    ProblemDetail,
    JudgeTest,
    PerTestResult,
    Language,
} from '@codesikhe/shared';
import { api } from '@/lib/apiClient';

// --- Types ---

export interface ProblemListFilters {
    tags?: string[];
    minDifficulty?: number;
    maxDifficulty?: number;
    search?: string;
    page?: number;
    pageSize?: number;
}

export interface ProblemListResponse {
    problems: ProblemSummary[];
    total: number;
    page: number;
    pageSize: number;
}

export interface JudgeTestsResponse {
    tests: JudgeTest[];
    timeLimitMs: number;
}

export interface SubmitBody {
    problemCode: string;
    itemId?: string;
    source?: 'PRACTICE' | 'COURSE' | 'SKILL_TEST';
    language: Language;
    code: string;
    passedCount: number;
    totalCount: number;
    timeMs?: number;
    perTest: PerTestResult[];
}

// --- Fetchers ---

async function fetchProblems(filters: ProblemListFilters): Promise<ProblemListResponse> {
    const params = new URLSearchParams();
    if (filters.tags && filters.tags.length > 0) params.set('tags', filters.tags.join(','));
    if (filters.minDifficulty !== undefined)
        params.set('minDifficulty', String(filters.minDifficulty));
    if (filters.maxDifficulty !== undefined)
        params.set('maxDifficulty', String(filters.maxDifficulty));
    if (filters.search) params.set('search', filters.search);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.pageSize) params.set('pageSize', String(filters.pageSize));
    const qs = params.toString();
    return api.get<ProblemListResponse>(`/problems${qs ? `?${qs}` : ''}`);
}

async function fetchProblem(code: string): Promise<ProblemDetail> {
    const res = await api.get<{ problem: ProblemDetail }>(`/problems/${encodeURIComponent(code)}`);
    return res.problem;
}

async function fetchJudgeTests(code: string): Promise<JudgeTestsResponse> {
    return api.get<JudgeTestsResponse>(`/problems/${encodeURIComponent(code)}/judge-tests`);
}

async function submitSolution(body: SubmitBody): Promise<{ xpAwarded: number; firstAc: boolean }> {
    return api.post('/submissions', body);
}

// --- Query keys ---

export const problemKeys = {
    all: ['problems'] as const,
    list: (filters: ProblemListFilters) => [...problemKeys.all, 'list', filters] as const,
    detail: (code: string) => [...problemKeys.all, 'detail', code] as const,
    judgeTests: (code: string) => [...problemKeys.all, 'judge-tests', code] as const,
};

// --- Hooks ---

export function useProblems(filters: ProblemListFilters) {
    return useQuery({
        queryKey: problemKeys.list(filters),
        queryFn: () => fetchProblems(filters),
        staleTime: 30_000,
    });
}

export function useProblem(code: string | undefined) {
    return useQuery({
        queryKey: problemKeys.detail(code ?? ''),
        queryFn: () => fetchProblem(code!),
        enabled: Boolean(code),
        staleTime: 60_000,
    });
}

export function useJudgeTests() {
    return useMutation({
        mutationFn: fetchJudgeTests,
    });
}

export function useSubmitSolution() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: submitSolution,
        onSuccess: (_data, variables) => {
            // Invalidate the problem detail (solve status + solution unlock)
            void qc.invalidateQueries({ queryKey: problemKeys.detail(variables.problemCode) });
            // Invalidate submissions list for this problem
            void qc.invalidateQueries({ queryKey: ['submissions'] });
            // Invalidate progress (XP/streaks may have changed)
            void qc.invalidateQueries({ queryKey: ['enrollments'] });
        },
    });
}
