-- Database Schema Update Script
-- Run this in your Supabase SQL Editor to update your existing database

-- Step 1: Update the reading_lists table to support custom lists
ALTER TABLE reading_lists 
DROP CONSTRAINT IF EXISTS reading_lists_list_type_check;

ALTER TABLE reading_lists 
ADD CONSTRAINT reading_lists_list_type_check 
CHECK (list_type IN ('currently_reading', 'want_to_read', 'custom'));

-- Step 2: Update the handle_new_user function to create default lists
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

-- Step 3: Create default lists for existing users who don't have them
-- This will create default lists for any existing users who don't already have them
INSERT INTO reading_lists (user_id, name, description, list_type, is_public)
SELECT 
  up.id,
  'Currently Reading',
  'Books I am currently reading',
  'currently_reading',
  false
FROM user_profiles up
WHERE NOT EXISTS (
  SELECT 1 FROM reading_lists rl 
  WHERE rl.user_id = up.id AND rl.list_type = 'currently_reading'
);

INSERT INTO reading_lists (user_id, name, description, list_type, is_public)
SELECT 
  up.id,
  'Want to Read',
  'Books I want to read',
  'want_to_read',
  false
FROM user_profiles up
WHERE NOT EXISTS (
  SELECT 1 FROM reading_lists rl 
  WHERE rl.user_id = up.id AND rl.list_type = 'want_to_read'
);

-- Step 4: Update any existing lists that don't have proper names
UPDATE reading_lists 
SET name = 'Currently Reading', description = 'Books I am currently reading'
WHERE list_type = 'currently_reading' AND (name IS NULL OR name = '');

UPDATE reading_lists 
SET name = 'Want to Read', description = 'Books I want to read'
WHERE list_type = 'want_to_read' AND (name IS NULL OR name = '');
