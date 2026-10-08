import { useQuery } from '@tanstack/react-query';
import type { SubmissionSummary, SubmissionDetail } from '@codesikhe/shared';
import { api } from '@/lib/apiClient';

interface ListResponse {
    submissions: SubmissionSummary[];
    total: number;
    page: number;
    pageSize: number;
}

async function fetchSubmissions(problemCode?: string): Promise<ListResponse> {
    const qs = problemCode ? `?problemCode=${encodeURIComponent(problemCode)}` : '';
    return api.get<ListResponse>(`/submissions${qs}`);
}

async function fetchSubmission(id: string): Promise<SubmissionDetail> {
    const res = await api.get<{ submission: SubmissionDetail }>(`/submissions/${id}`);
    return res.submission;
}

export const submissionKeys = {
    all: ['submissions'] as const,
    list: (problemCode?: string) =>
        [...submissionKeys.all, 'list', problemCode ?? '__all__'] as const,
    detail: (id: string) => [...submissionKeys.all, 'detail', id] as const,
};

export function useSubmissions(problemCode?: string) {
    return useQuery({
        queryKey: submissionKeys.list(problemCode),
        queryFn: () => fetchSubmissions(problemCode),
        staleTime: 15_000,
    });
}

export function useSubmission(id: string | undefined) {
    return useQuery({
        queryKey: submissionKeys.detail(id ?? ''),
        queryFn: () => fetchSubmission(id!),
        enabled: Boolean(id),
        staleTime: 60_000,
    });
}
