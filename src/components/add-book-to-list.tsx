'use client';

import { useState } from 'react';
import { Book, ReadingList } from '@/types/book';
import { useAddBookToList } from '@/hooks/useUserBookLists';
import { useReadingLists } from '@/hooks/useReadingLists';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AddBookToListProps {
  book: Book;
  onSuccess?: () => void;
}

export function AddBookToList({ book, onSuccess }: AddBookToListProps) {
  const [selectedListId, setSelectedListId] = useState<string>('');
  const addBookMutation = useAddBookToList();
  const { data: readingLists, isLoading } = useReadingLists();

  const handleAddToList = async () => {
    if (!selectedListId) return;

    try {
      await addBookMutation.mutateAsync({
        list_id: selectedListId,
        book_key: book.key,
        book_title: book.title,
        book_author: book.author_name?.join(', '),
        book_cover_id: book.cover_i,
      });
      
      setSelectedListId('');
      onSuccess?.();
    } catch (error) {
      console.error('Failed to add book to list:', error);
    }
  };

  if (isLoading) {
    return (
      <Card className="mt-4">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">Loading lists...</p>
        </CardContent>
      </Card>
    );
  }

  if (!readingLists || readingLists.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            No reading lists found. Create a list first to add books.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-4">
      <CardContent>
        <div className="flex flex-col gap-5">
          <div className="flex-1">
            <h3 className="font-medium text-sm mb-2">Add to Reading List</h3>
            <Select value={selectedListId} onValueChange={setSelectedListId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a list" />
              </SelectTrigger>
              <SelectContent>
                {readingLists.map((list: ReadingList) => (
                  <SelectItem key={list.id} value={list.id}>
                    {list.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={handleAddToList}
            disabled={addBookMutation.isPending || !selectedListId}
            size="sm"
          >
            {addBookMutation.isPending ? 'Adding...' : 'Add to List'}
          </Button>
        </div>
        {addBookMutation.isError && (
          <p className="text-red-600 text-sm mt-2">
            {addBookMutation.error?.message || 'Failed to add book to list'}
          </p>
        )}
        {addBookMutation.isSuccess && (
          <p className="text-green-600 text-sm mt-2">
            Book added to list successfully!
          </p>
        )}
      </CardContent>
    </Card>
  );
}
