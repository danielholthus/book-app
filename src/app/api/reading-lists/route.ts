import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { CreateReadingListParams } from '@/types/book';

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

    // Build the query with book count
    let query = supabase
      .from('reading_lists')
      .select(`
        *,
        book_count:user_book_lists(count)
      `)
      .eq('user_id', user.id)
      .order('name', { ascending: true });

    // Filter by list type if provided
    if (listType && ['currently_reading', 'want_to_read', 'custom'].includes(listType)) {
      query = query.eq('list_type', listType);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to fetch reading lists' }, { status: 500 });
    }

    const transformedData = data?.map(list => ({
      ...list,
      book_count: list.book_count?.[0]?.count || 0,
    }));

    return NextResponse.json(transformedData);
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

    const body: CreateReadingListParams = await request.json();
    
    // Validate required fields
    if (!body.name || !body.list_type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate list type - only allow custom lists to be created
    if (body.list_type !== 'custom') {
      return NextResponse.json({ error: 'Only custom lists can be created' }, { status: 400 });
    }

    // Check if user already has a list with this name
    const { data: existingList } = await supabase
      .from('reading_lists')
      .select('id')
      .eq('user_id', user.id)
      .eq('name', body.name)
      .single();

    if (existingList) {
      return NextResponse.json({ error: `You already have a list named "${body.name}"` }, { status: 409 });
    }

    // Insert the new reading list
    const { data, error } = await supabase
      .from('reading_lists')
      .insert({
        user_id: user.id,
        name: body.name,
        description: body.description,
        list_type: body.list_type,
        is_public: body.is_public || false,
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to create reading list' }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
