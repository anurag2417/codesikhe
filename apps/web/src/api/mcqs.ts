import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { McqPublic, AnswerMcqResponse } from '@codesikhe/shared';
import { api } from '@/lib/apiClient';

async function fetchMcq(code: string): Promise<McqPublic> {
    const res = await api.get<{ mcq: McqPublic }>(`/mcqs/${encodeURIComponent(code)}`);
    return res.mcq;
}

async function answerMcq(code: string, selected: string[]): Promise<AnswerMcqResponse> {
    return api.post<AnswerMcqResponse>(`/mcqs/${encodeURIComponent(code)}/answer`, { selected });
}

export const mcqKeys = {
    all: ['mcqs'] as const,
    detail: (code: string) => [...mcqKeys.all, 'detail', code] as const,
};

export function useMcq(code: string | undefined) {
    return useQuery({
        queryKey: mcqKeys.detail(code ?? ''),
        queryFn: () => fetchMcq(code!),
        enabled: Boolean(code),
        staleTime: 60_000,
    });
}

export function useAnswerMcq() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ code, selected }: { code: string; selected: string[] }) =>
            answerMcq(code, selected),
        onSuccess: (_data, variables) => {
            void qc.invalidateQueries({ queryKey: mcqKeys.detail(variables.code) });
        },
    });
}
