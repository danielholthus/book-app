import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userBookListApi } from '@/lib/api';
import { AddBookToListParams, UpdateBookListParams } from '@/types/book';

export const userBookListKeys = {
  all: ['userBookLists'] as const,
  lists: () => [...userBookListKeys.all, 'list'] as const,
  list: (listId?: string) => [...userBookListKeys.lists(), listId] as const,
};

export function useUserBookLists(listId?: string) {
  return useQuery({
    queryKey: userBookListKeys.list(listId),
    queryFn: () => userBookListApi.getUserBookLists(listId),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useAddBookToList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: AddBookToListParams) => userBookListApi.addBookToList(params),
    onSuccess: () => {
      // Invalidate and refetch user book lists
      queryClient.invalidateQueries({ queryKey: userBookListKeys.lists() });
    },
  });
}

export function useUpdateBookList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, params }: { id: string; params: UpdateBookListParams }) =>
      userBookListApi.updateBookList(id, params),
    onSuccess: () => {
      // Invalidate and refetch user book lists
      queryClient.invalidateQueries({ queryKey: userBookListKeys.lists() });
    },
  });
}

export function useDeleteBookList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userBookListApi.deleteBookList(id),
    onSuccess: () => {
      // Invalidate and refetch user book lists
      queryClient.invalidateQueries({ queryKey: userBookListKeys.lists() });
    },
  });
}
