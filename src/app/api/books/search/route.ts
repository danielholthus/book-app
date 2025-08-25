import { NextRequest, NextResponse } from 'next/server';
import { SearchParams } from '@/types/book';

const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '20';
    const fields = searchParams.get('fields') || 'key,title,author_name,first_publish_year,cover_i,cover_edition_key,publisher,isbn,number_of_pages_median,ratings_average,ratings_count,subject,language';

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter "q" is required' },
        { status: 400 }
      );
    }

    const openLibraryUrl = new URL('/search.json', OPEN_LIBRARY_BASE_URL);
    openLibraryUrl.searchParams.set('q', query);
    openLibraryUrl.searchParams.set('page', page);
    openLibraryUrl.searchParams.set('limit', limit);
    openLibraryUrl.searchParams.set('fields', fields);

    const response = await fetch(openLibraryUrl.toString(), {
      headers: {
        'User-Agent': 'BookApp/1.0 (https://github.com/yourusername/book-app)',
      },
    });

    if (!response.ok) {
      throw new Error(`Open Library API responded with status: ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching books:', error);
    return NextResponse.json(
      { error: 'Failed to fetch books' },
      { status: 500 }
    );
  }
}
