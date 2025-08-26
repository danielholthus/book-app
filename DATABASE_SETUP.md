# Database Setup Instructions

To enable the book list functionality, you need to create the following tables in your Supabase database.

## SQL Schema

Run the following SQL commands in your Supabase SQL Editor:

```sql
-- Create user_profiles table to store user profile information
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  display_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reading_lists table to store user's reading lists
CREATE TABLE reading_lists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  list_type TEXT NOT NULL CHECK (list_type IN ('currently_reading', 'want_to_read', 'custom')),
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_book_lists table to store books in reading lists
CREATE TABLE user_book_lists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  list_id UUID REFERENCES reading_lists(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  book_key TEXT NOT NULL,
  book_title TEXT NOT NULL,
  book_author TEXT,
  book_cover_id INTEGER,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  started_reading_at TIMESTAMP WITH TIME ZONE,
  finished_reading_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  UNIQUE(list_id, book_key)
);

-- Create indexes for better performance
CREATE INDEX idx_user_profiles_username ON user_profiles(username);
CREATE INDEX idx_user_profiles_is_public ON user_profiles(is_public);
CREATE INDEX idx_reading_lists_user_id ON reading_lists(user_id);
CREATE INDEX idx_reading_lists_is_public ON reading_lists(is_public);
CREATE INDEX idx_reading_lists_list_type ON reading_lists(list_type);
CREATE INDEX idx_user_book_lists_list_id ON user_book_lists(list_id);
CREATE INDEX idx_user_book_lists_user_id ON user_book_lists(user_id);
CREATE INDEX idx_user_book_lists_book_key ON user_book_lists(book_key);

-- Enable Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_book_lists ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_profiles
CREATE POLICY "Users can view public profiles" ON user_profiles
  FOR SELECT USING (is_public = true OR auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create RLS policies for reading_lists
CREATE POLICY "Users can view public lists" ON reading_lists
  FOR SELECT USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can insert their own lists" ON reading_lists
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lists" ON reading_lists
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own lists" ON reading_lists
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for user_book_lists
CREATE POLICY "Users can view books in public lists" ON user_book_lists
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM reading_lists 
      WHERE reading_lists.id = user_book_lists.list_id 
      AND (reading_lists.is_public = true OR reading_lists.user_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert books in their own lists" ON user_book_lists
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM reading_lists 
      WHERE reading_lists.id = user_book_lists.list_id 
      AND reading_lists.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update books in their own lists" ON user_book_lists
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM reading_lists 
      WHERE reading_lists.id = user_book_lists.list_id 
      AND reading_lists.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete books in their own lists" ON user_book_lists
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM reading_lists 
      WHERE reading_lists.id = user_book_lists.list_id 
      AND reading_lists.user_id = auth.uid()
    )
  );

-- Create function to automatically create user profile and default lists on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Create user profile
  INSERT INTO public.user_profiles (id, username, display_name)
  VALUES (new.id, new.raw_user_meta_data->>'username', new.raw_user_meta_data->>'full_name');
  
  -- Create default reading lists
  INSERT INTO public.reading_lists (user_id, name, description, list_type, is_public)
  VALUES 
    (new.id, 'Currently Reading', 'Books I am currently reading', 'currently_reading', false),
    (new.id, 'Want to Read', 'Books I want to read', 'want_to_read', false);
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create user profile and default lists
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

## Features

After setting up the database, you'll have access to:

1. **Book Search**: Search for books using the Open Library API
2. **Default Lists**: Every user gets "Currently Reading" and "Want to Read" lists automatically
3. **Custom Lists**: Create custom reading lists with any name
4. **Public Lists**: Make your lists public for others to see
5. **User Profiles**: Public user profiles with usernames
6. **List Discovery**: Browse and view other users' public lists
7. **Reading Progress**: Track reading progress with dates and ratings
8. **User Authentication**: Secure access to personal lists

## How to Use

1. **Search for Books**: Use the search bar to find books by title, author, or subject
2. **Use Default Lists**: Every user automatically gets "Currently Reading" and "Want to Read" lists
3. **Create Custom Lists**: Create additional custom lists with any name you want
4. **Add to Lists**: Add books to any of your lists
5. **Make Lists Public**: Toggle list visibility to share with others
6. **Discover Lists**: Browse other users' public reading lists
7. **Manage Books**: Remove books from your lists or update reading progress

The app automatically handles user authentication and ensures users can only modify their own lists while being able to view public lists from other users. Default lists cannot be deleted, but custom lists can be removed as needed.
