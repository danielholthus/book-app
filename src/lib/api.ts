import { BookSearchResponse, BookDetails, SearchParams } from '@/types/book';

const API_BASE_URL = '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      errorData.error || `HTTP error! status: ${response.status}`,
      response.status,
      errorData
    );
  }
  return response.json();
}

export const bookApi = {
  async searchBooks(params: SearchParams): Promise<BookSearchResponse> {
    const searchParams = new URLSearchParams({
      q: params.q,
      ...(params.page && { page: params.page.toString() }),
      ...(params.limit && { limit: params.limit.toString() }),
      ...(params.fields && { fields: params.fields }),
    });

    const response = await fetch(`${API_BASE_URL}/books/search?${searchParams}`);
    return handleResponse<BookSearchResponse>(response);
  },

  async getBookDetails(id: string): Promise<BookDetails> {
    const response = await fetch(`${API_BASE_URL}/books/${id}`);
    return handleResponse<BookDetails>(response);
  },

  async getPopularBooks(limit: number = 20): Promise<BookSearchResponse> {
    // Using a popular search term to get trending books
    return this.searchBooks({
      q: 'subject:fiction',
      limit: limit,
    });
  },
};
