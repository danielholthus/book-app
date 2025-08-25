import { NextRequest, NextResponse } from 'next/server';

const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Book ID is required' },
        { status: 400 }
      );
    }

    const openLibraryUrl = `${OPEN_LIBRARY_BASE_URL}/works/${id}.json`;

    const response = await fetch(openLibraryUrl, {
      headers: {
        'User-Agent': 'BookApp/1.0 (https://github.com/yourusername/book-app)',
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { error: 'Book not found' },
          { status: 404 }
        );
      }
      throw new Error(`Open Library API responded with status: ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching book details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch book details' },
      { status: 500 }
    );
  }
}
