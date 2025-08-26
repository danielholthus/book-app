export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  cover_edition_key?: string;
  publisher?: string[];
  isbn?: string[];
  number_of_pages_median?: number;
  ratings_average?: number;
  ratings_count?: number;
  subject?: string[];
  language?: string[];
}

export interface BookSearchResponse {
  numFound: number;
  start: number;
  docs: Book[];
}

export interface BookDetails {
  key: string;
  title: string;
  authors?: Array<{
    key: string;
    name: string;
  }>;
  first_publish_date?: string;
  covers?: number[];
  publishers?: Array<{
    name: string;
  }>;
  isbn_13?: string[];
  isbn_10?: string[];
  number_of_pages_median?: number;
  subjects?: string[];
  languages?: Array<{
    key: string;
  }>;
  description?: string | { value: string };
  works?: Array<{
    key: string;
  }>;
}

export interface SearchParams {
  q: string;
  page?: number;
  limit?: number;
  fields?: string;
}

export interface UserProfile {
  id: string;
  username?: string;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReadingList {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  list_type: 'currently_reading' | 'want_to_read' | 'custom';
  is_public: boolean;
  created_at: string;
  updated_at: string;
  user_profile?: UserProfile;
  book_count?: number;
}

export interface UserBookList {
  id: string;
  list_id: string;
  user_id: string;
  book_key: string;
  book_title: string;
  book_author?: string;
  book_cover_id?: number;
  added_at: string;
  started_reading_at?: string;
  finished_reading_at?: string;
  notes?: string;
  rating?: number;
  reading_list?: ReadingList;
}

export interface CreateReadingListParams {
  name: string;
  description?: string;
  list_type: 'custom';
  is_public?: boolean;
}

export interface UpdateReadingListParams {
  name?: string;
  description?: string;
  is_public?: boolean;
}

export interface AddBookToListParams {
  list_id: string;
  book_key: string;
  book_title: string;
  book_author?: string;
  book_cover_id?: number;
}

export interface UpdateBookListParams {
  id: string;
  started_reading_at?: string;
  finished_reading_at?: string;
  notes?: string;
  rating?: number;
}

export interface PublicList {
  id: string;
  name: string;
  description?: string;
  list_type: 'currently_reading' | 'want_to_read';
  created_at: string;
  updated_at: string;
  user_profile: UserProfile;
  book_count: number;
}
