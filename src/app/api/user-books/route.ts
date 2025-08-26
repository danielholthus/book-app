import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { AddBookToListParams } from '@/types/book';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const listId = searchParams.get('list_id');

    // Build the query
    let query = supabase
      .from('user_book_lists')
      .select(`
        *,
        reading_lists (
          id,
          name,
          description,
          list_type,
          is_public
        )
      `)
      .eq('user_id', user.id)
      .order('added_at', { ascending: false });

    // Filter by list ID if provided
    if (listId) {
      query = query.eq('list_id', listId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to fetch book lists' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: AddBookToListParams = await request.json();
    
    // Validate required fields
    if (!body.list_id || !body.book_key || !body.book_title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify that the list belongs to the user
    const { data: list, error: listError } = await supabase
      .from('reading_lists')
      .select('id, name')
      .eq('id', body.list_id)
      .eq('user_id', user.id)
      .single();

    if (listError || !list) {
      return NextResponse.json({ error: 'List not found or access denied' }, { status: 404 });
    }

    // Check if book already exists in this list
    const { data: existingBook } = await supabase
      .from('user_book_lists')
      .select('id')
      .eq('list_id', body.list_id)
      .eq('book_key', body.book_key)
      .single();

    if (existingBook) {
      return NextResponse.json({ error: 'Book already exists in this list' }, { status: 409 });
    }

    // Insert the new book
    const { data, error } = await supabase
      .from('user_book_lists')
      .insert({
        list_id: body.list_id,
        user_id: user.id,
        book_key: body.book_key,
        book_title: body.book_title,
        book_author: body.book_author,
        book_cover_id: body.book_cover_id,
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to add book to list' }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
