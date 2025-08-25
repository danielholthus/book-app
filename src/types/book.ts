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
