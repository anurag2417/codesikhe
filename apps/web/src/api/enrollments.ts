import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EnrollmentSummary } from '@codesikhe/shared';
import { api } from '@/lib/apiClient';

async function fetchMyEnrollments(): Promise<EnrollmentSummary[]> {
    const res = await api.get<{ enrollments: EnrollmentSummary[] }>('/me/enrollments');
    return res.enrollments;
}

async function enrollInCourse(courseId: string): Promise<EnrollmentSummary> {
    const res = await api.post<{ enrollment: EnrollmentSummary }>('/enrollments', {
        courseId,
    });
    return res.enrollment;
}

export const enrollmentKeys = {
    all: ['enrollments'] as const,
    mine: () => [...enrollmentKeys.all, 'mine'] as const,
};

export function useMyEnrollments() {
    return useQuery({
        queryKey: enrollmentKeys.mine(),
        queryFn: fetchMyEnrollments,
        staleTime: 30_000,
    });
}

export function useEnroll() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: enrollInCourse,
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: enrollmentKeys.mine() });
        },
    });
}
