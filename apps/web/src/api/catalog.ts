import { useQuery } from '@tanstack/react-query';
import type { RoadmapSummary, RoadmapDetail, CourseDetail } from '@codesikhe/shared';
import { api } from '@/lib/apiClient';

// --- Fetchers ---

async function fetchRoadmaps(): Promise<RoadmapSummary[]> {
    const res = await api.get<{ roadmaps: RoadmapSummary[] }>('/roadmaps');
    return res.roadmaps;
}

async function fetchRoadmap(slug: string): Promise<RoadmapDetail> {
    const res = await api.get<{ roadmap: RoadmapDetail }>(`/roadmaps/${encodeURIComponent(slug)}`);
    return res.roadmap;
}

async function fetchCourse(slug: string): Promise<CourseDetail> {
    const res = await api.get<{ course: CourseDetail }>(`/courses/${encodeURIComponent(slug)}`);
    return res.course;
}

// --- Query keys ---

export const catalogKeys = {
    all: ['catalog'] as const,
    roadmaps: () => [...catalogKeys.all, 'roadmaps'] as const,
    roadmap: (slug: string) => [...catalogKeys.all, 'roadmap', slug] as const,
    course: (slug: string) => [...catalogKeys.all, 'course', slug] as const,
};

// --- Hooks ---

export function useRoadmaps() {
    return useQuery({
        queryKey: catalogKeys.roadmaps(),
        queryFn: fetchRoadmaps,
        staleTime: 60_000,
    });
}

export function useRoadmap(slug: string | undefined) {
    return useQuery({
        queryKey: catalogKeys.roadmap(slug ?? ''),
        queryFn: () => fetchRoadmap(slug!),
        enabled: Boolean(slug),
        staleTime: 60_000,
    });
}

export function useCourse(slug: string | undefined) {
    return useQuery({
        queryKey: catalogKeys.course(slug ?? ''),
        queryFn: () => fetchCourse(slug!),
        enabled: Boolean(slug),
        staleTime: 60_000,
    });
}
