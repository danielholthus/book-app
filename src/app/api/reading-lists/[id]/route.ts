import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { UpdateReadingListParams } from '@/types/book';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the reading list with user profile and books
    const { data, error } = await supabase
      .from('reading_lists')
      .select(`
        *,
        user_profiles!reading_lists_user_id_fkey (
          id,
          username,
          display_name,
          avatar_url,
          is_public
        ),
        user_book_lists (
          id,
          book_key,
          book_title,
          book_author,
          book_cover_id,
          added_at,
          started_reading_at,
          finished_reading_at,
          notes,
          rating
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Reading list not found' }, { status: 404 });
      }
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to fetch reading list' }, { status: 500 });
    }

    // Check if user can access this list
    if (!data.is_public && data.user_id !== user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: UpdateReadingListParams = await request.json();

    // Update the reading list
    const { data, error } = await supabase
      .from('reading_lists')
      .update({
        name: body.name,
        description: body.description,
        is_public: body.is_public,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id) // Ensure user can only update their own lists
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Reading list not found' }, { status: 404 });
      }
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to update reading list' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Delete the reading list (this will cascade delete all books in the list)
    const { error } = await supabase
      .from('reading_lists')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id); // Ensure user can only delete their own lists

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to delete reading list' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Reading list deleted successfully' });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
