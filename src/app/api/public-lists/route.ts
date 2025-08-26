import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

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
    const listType = searchParams.get('list_type');
    const username = searchParams.get('username');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build the query for public lists
    let query = supabase
      .from('reading_lists')
      .select(`
        *,
        user_profiles!reading_lists_user_id_fkey (
          id,
          username,
          display_name,
          avatar_url
        ),
        user_book_lists (count)
      `)
      .eq('is_public', true)
      .neq('user_id', user.id) // Exclude current user's lists
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Filter by list type if provided
    if (listType && ['currently_reading', 'want_to_read', 'custom'].includes(listType)) {
      query = query.eq('list_type', listType);
    }

    // Filter by username if provided
    if (username) {
      query = query.eq('user_profiles.username', username);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to fetch public lists' }, { status: 500 });
    }

    // Transform the data to include book count
    const transformedData = data?.map(list => ({
      ...list,
      book_count: list.user_book_lists?.[0]?.count || 0,
      user_profile: list.user_profiles
    }));

    return NextResponse.json(transformedData);
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
