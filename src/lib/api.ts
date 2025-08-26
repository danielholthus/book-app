import { BookSearchResponse, BookDetails, SearchParams, UserBookList, AddBookToListParams, UpdateBookListParams, ReadingList, CreateReadingListParams, UpdateReadingListParams, PublicList } from '@/types/book';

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

export const readingListApi = {
  async getReadingLists(listType?: 'currently_reading' | 'want_to_read'): Promise<ReadingList[]> {
    const searchParams = new URLSearchParams();
    if (listType) {
      searchParams.set('list_type', listType);
    }

    const response = await fetch(`${API_BASE_URL}/reading-lists?${searchParams}`);
    return handleResponse<ReadingList[]>(response);
  },

  async createReadingList(params: CreateReadingListParams): Promise<ReadingList> {
    const response = await fetch(`${API_BASE_URL}/reading-lists`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    return handleResponse<ReadingList>(response);
  },

  async getReadingList(id: string): Promise<ReadingList> {
    const response = await fetch(`${API_BASE_URL}/reading-lists/${id}`);
    return handleResponse<ReadingList>(response);
  },

  async updateReadingList(id: string, params: UpdateReadingListParams): Promise<ReadingList> {
    const response = await fetch(`${API_BASE_URL}/reading-lists/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    return handleResponse<ReadingList>(response);
  },

  async deleteReadingList(id: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/reading-lists/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ message: string }>(response);
  },
};

export const publicListApi = {
  async getPublicLists(params?: {
    listType?: 'currently_reading' | 'want_to_read';
    username?: string;
    limit?: number;
    offset?: number;
  }): Promise<PublicList[]> {
    const searchParams = new URLSearchParams();
    if (params?.listType) {
      searchParams.set('list_type', params.listType);
    }
    if (params?.username) {
      searchParams.set('username', params.username);
    }
    if (params?.limit) {
      searchParams.set('limit', params.limit.toString());
    }
    if (params?.offset) {
      searchParams.set('offset', params.offset.toString());
    }

    const response = await fetch(`${API_BASE_URL}/public-lists?${searchParams}`);
    return handleResponse<PublicList[]>(response);
  },
};

export const userBookListApi = {
  async getUserBookLists(listId?: string): Promise<UserBookList[]> {
    const searchParams = new URLSearchParams();
    if (listId) {
      searchParams.set('list_id', listId);
    }

    const response = await fetch(`${API_BASE_URL}/user-books?${searchParams}`);
    return handleResponse<UserBookList[]>(response);
  },

  async addBookToList(params: AddBookToListParams): Promise<UserBookList> {
    const response = await fetch(`${API_BASE_URL}/user-books`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    return handleResponse<UserBookList>(response);
  },

  async updateBookList(id: string, params: UpdateBookListParams): Promise<UserBookList> {
    const response = await fetch(`${API_BASE_URL}/user-books/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    return handleResponse<UserBookList>(response);
  },

  async deleteBookList(id: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/user-books/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ message: string }>(response);
  },
};
