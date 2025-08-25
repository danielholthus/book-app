import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { bookApi } from '@/lib/api';
import { SearchParams } from '@/types/book';

export const bookKeys = {
  all: ['books'] as const,
  lists: () => [...bookKeys.all, 'list'] as const,
  list: (filters: SearchParams) => [...bookKeys.lists(), filters] as const,
  details: () => [...bookKeys.all, 'detail'] as const,
  detail: (id: string) => [...bookKeys.details(), id] as const,
  popular: () => [...bookKeys.all, 'popular'] as const,
};

export function useSearchBooks(params: SearchParams) {
  return useQuery({
    queryKey: bookKeys.list(params),
    queryFn: () => bookApi.searchBooks(params),
    enabled: !!params.q && params.q.trim().length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useInfiniteSearchBooks(params: Omit<SearchParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: bookKeys.list(params),
    queryFn: ({ pageParam = 1 }) =>
      bookApi.searchBooks({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const hasMore = lastPage.docs.length > 0 && lastPage.start + lastPage.docs.length < lastPage.numFound;
      return hasMore ? allPages.length + 1 : undefined;
    },
    enabled: !!params.q && params.q.trim().length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useBookDetails(id: string) {
  return useQuery({
    queryKey: bookKeys.detail(id),
    queryFn: () => bookApi.getBookDetails(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function usePopularBooks(limit: number = 20) {
  return useQuery({
    queryKey: bookKeys.popular(),
    queryFn: () => bookApi.getPopularBooks(limit),
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
}
