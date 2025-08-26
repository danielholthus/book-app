import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { readingListApi, publicListApi } from '@/lib/api';
import { CreateReadingListParams, UpdateReadingListParams } from '@/types/book';

interface PublicListParams {
  listType?: 'currently_reading' | 'want_to_read';
  username?: string;
  limit?: number;
  offset?: number;
}

export const readingListKeys = {
  all: ['readingLists'] as const,
  lists: () => [...readingListKeys.all, 'list'] as const,
  list: (listType?: 'currently_reading' | 'want_to_read') => [...readingListKeys.lists(), listType] as const,
  details: () => [...readingListKeys.all, 'detail'] as const,
  detail: (id: string) => [...readingListKeys.details(), id] as const,
  public: () => [...readingListKeys.all, 'public'] as const,
  publicList: (params?: PublicListParams) => [...readingListKeys.public(), params] as const,
};

export function useReadingLists(listType?: 'currently_reading' | 'want_to_read') {
  return useQuery({
    queryKey: readingListKeys.list(listType),
    queryFn: () => readingListApi.getReadingLists(listType),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useReadingList(id: string) {
  return useQuery({
    queryKey: readingListKeys.detail(id),
    queryFn: () => readingListApi.getReadingList(id),
    enabled: !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useCreateReadingList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: CreateReadingListParams) => readingListApi.createReadingList(params),
    onSuccess: () => {
      // Invalidate and refetch reading lists
      queryClient.invalidateQueries({ queryKey: readingListKeys.lists() });
    },
  });
}

export function useUpdateReadingList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, params }: { id: string; params: UpdateReadingListParams }) =>
      readingListApi.updateReadingList(id, params),
    onSuccess: (data) => {
      // Invalidate and refetch reading lists
      queryClient.invalidateQueries({ queryKey: readingListKeys.lists() });
      queryClient.invalidateQueries({ queryKey: readingListKeys.detail(data.id) });
    },
  });
}

export function useDeleteReadingList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => readingListApi.deleteReadingList(id),
    onSuccess: () => {
      // Invalidate and refetch reading lists
      queryClient.invalidateQueries({ queryKey: readingListKeys.lists() });
    },
  });
}

export function usePublicLists(params?: PublicListParams) {
  return useQuery({
    queryKey: readingListKeys.publicList(params),
    queryFn: () => publicListApi.getPublicLists(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
