import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';

export interface Bookmark {
    id: string;
    createdAt: string;
    problemCode: string | null;
    problemTitle: string | null;
    mcqCode: string | null;
}

async function fetchBookmarks(): Promise<Bookmark[]> {
    const res = await api.get<{ bookmarks: Bookmark[] }>('/bookmarks');
    return res.bookmarks;
}

async function addBookmark(input: { problemCode?: string; mcqCode?: string }): Promise<void> {
    await api.post('/bookmarks', input);
}

async function removeBookmark(input: { problemCode?: string; mcqCode?: string }): Promise<void> {
    await api.delete('/bookmarks', input);
}

export const bookmarkKeys = {
    all: ['bookmarks'] as const,
    list: () => [...bookmarkKeys.all, 'list'] as const,
};

export function useBookmarks() {
    return useQuery({
        queryKey: bookmarkKeys.list(),
        queryFn: fetchBookmarks,
        staleTime: 30_000,
    });
}

export function useAddBookmark() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: addBookmark,
        onSuccess: () => void qc.invalidateQueries({ queryKey: bookmarkKeys.list() }),
    });
}

export function useRemoveBookmark() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: removeBookmark,
        onSuccess: () => void qc.invalidateQueries({ queryKey: bookmarkKeys.list() }),
    });
}
