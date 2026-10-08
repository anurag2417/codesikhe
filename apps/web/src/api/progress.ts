import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CourseProgress } from '@codesikhe/shared';
import { api } from '@/lib/apiClient';

async function fetchCourseProgress(courseId: string): Promise<CourseProgress> {
    const res = await api.get<{ progress: CourseProgress }>(
        `/me/progress?courseId=${encodeURIComponent(courseId)}`,
    );
    return res.progress;
}

async function completeReadingItem(
    itemId: string,
): Promise<{ courseId: string; completed: boolean }> {
    return api.post(`/progress/items/${encodeURIComponent(itemId)}/complete`, {});
}

export const progressKeys = {
    all: ['progress'] as const,
    course: (courseId: string) => [...progressKeys.all, 'course', courseId] as const,
};

export function useCourseProgress(courseId: string | undefined, enabled = true) {
    return useQuery({
        queryKey: progressKeys.course(courseId ?? ''),
        queryFn: () => fetchCourseProgress(courseId!),
        enabled: Boolean(courseId) && enabled,
        staleTime: 15_000,
    });
}

export function useCompleteReadingItem() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: completeReadingItem,
        onSuccess: (data) => {
            // Invalidate progress for that course and the enrollment list.
            void qc.invalidateQueries({ queryKey: progressKeys.course(data.courseId) });
            void qc.invalidateQueries({ queryKey: ['enrollments'] });
        },
    });
}
