'use client';

import { useState } from 'react';
import { useReadingLists, useDeleteReadingList } from '@/hooks/useReadingLists';
import { useUserBookLists, useDeleteBookList } from '@/hooks/useUserBookLists';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, BookOpen, Clock, Eye, EyeOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useUpdateReadingList } from '@/hooks/useReadingLists';
import { UserBookList, ReadingList } from '@/types/book';
import Image from 'next/image';

export function UserReadingLists() {
  const [selectedListId, setSelectedListId] = useState<string>('');
  
  const { data: readingLists, isLoading: loadingLists } = useReadingLists();
  const { data: books, isLoading: loadingBooks } = useUserBookLists(selectedListId);
  const deleteListMutation = useDeleteReadingList();
  const deleteBookMutation = useDeleteBookList();
  const updateListMutation = useUpdateReadingList();

  const handleDeleteList = async (id: string) => {
    // Prevent deletion of default lists
    const list = readingLists?.find(l => l.id === id);
    if (list && ['currently_reading', 'want_to_read'].includes(list.list_type)) {
      alert('Default lists cannot be deleted. You can only delete custom lists.');
      return;
    }

    if (confirm('Are you sure you want to delete this list? This will also remove all books in the list.')) {
      try {
        await deleteListMutation.mutateAsync(id);
        if (selectedListId === id) {
          setSelectedListId('');
        }
      } catch (error) {
        console.error('Failed to delete list:', error);
      }
    }
  };

  const handleDeleteBook = async (id: string) => {
    if (confirm('Are you sure you want to remove this book from your list?')) {
      try {
        await deleteBookMutation.mutateAsync(id);
      } catch (error) {
        console.error('Failed to delete book:', error);
      }
    }
  };

  const handleTogglePublic = async (listId: string, isPublic: boolean) => {
    try {
      await updateListMutation.mutateAsync({
        id: listId,
        params: { is_public: !isPublic }
      });
    } catch (error) {
      console.error('Failed to update list visibility:', error);
    }
  };

  const getCoverImageUrl = (coverId?: number) => {
    if (!coverId) return null;
    return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const renderBookCard = (book: UserBookList) => (
    <div key={book.id} className="relative overflow-hidden group rounded-xl">
      {book.book_cover_id ? (
        <div className="relative w-full h-92">
          <Image
            src={getCoverImageUrl(book.book_cover_id) ?? ''}
            alt={book.book_title}
            className="w-full h-full object-cover"
            width={300}
            height={400}
          />
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          
          {/* Book details as overlay pills */}
          <div className="absolute bottom-3 left-3 right-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white text-sm truncate mb-1 drop-shadow-lg">
                  {book.book_title}
                </h3>
                {book.book_author && (
                  <p className="text-white/90 text-xs truncate drop-shadow-lg">
                    {book.book_author}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteBook(book.id)}
                disabled={deleteBookMutation.isPending}
                className="text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 h-8 w-8"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Info pills */}
            <div className="flex flex-wrap gap-1">
              <Badge variant="secondary" className="text-xs bg-white/90 text-black">
                <Clock className="w-3 h-3 mr-1" />
                Added {formatDate(book.added_at)}
              </Badge>
              
              {book.started_reading_at && (
                <Badge variant="secondary" className="text-xs bg-white/90 text-black">
                  <BookOpen className="w-3 h-3 mr-1" />
                  Started {formatDate(book.started_reading_at)}
                </Badge>
              )}
              
              {book.rating && (
                <Badge variant="secondary" className="text-xs bg-yellow-400/90 text-black">
                  ⭐ {book.rating}/5
                </Badge>
              )}
            </div>
          </div>
        </div>
      ) : (
        // Fallback for books without cover images
        <div className="p-4 bg-muted">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h3 className="font-medium text-sm mb-1">{book.book_title}</h3>
              {book.book_author && (
                <p className="text-sm text-muted-foreground mb-2">{book.book_author}</p>
              )}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>Added {formatDate(book.added_at)}</span>
              </div>
              {book.started_reading_at && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                  <BookOpen className="w-3 h-3" />
                  <span>Started {formatDate(book.started_reading_at)}</span>
                </div>
              )}
              {book.rating && (
                <div className="mt-2">
                  <Badge variant="secondary" className="text-xs">
                    ⭐ {book.rating}/5
                  </Badge>
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeleteBook(book.id)}
              disabled={deleteBookMutation.isPending}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  const renderListCard = (list: ReadingList) => (
    <Card 
      key={list.id} 
      className={`cursor-pointer transition-all hover:shadow-md ${
        selectedListId === list.id ? 'ring-2 ring-primary' : ''
      }`}
      onClick={() => setSelectedListId(list.id === selectedListId ? '' : list.id)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-1">{list.name}</CardTitle>
            {/* {list.description && (
              <p className="text-sm text-muted-foreground mb-2">{list.description}</p>
            )} */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {list.book_count || 0} book{(list.book_count || 0) !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {list.is_public ? <Eye className="w-4 h-4 text-green-600" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
              <Switch
                checked={list.is_public}
                onCheckedChange={() => handleTogglePublic(list.id, list.is_public)}
                onClick={(e) => e.stopPropagation()}
                className="scale-75"
              />
            </div>
            {/* Only show delete button for custom lists */}
            {list.list_type === 'custom' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteList(list.id);
                }}
                disabled={deleteListMutation.isPending}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
    </Card>
  );

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reading Lists */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>My Reading Lists</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingLists ? (
                <p className="text-center text-muted-foreground">Loading lists...</p>
              ) : readingLists && readingLists.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {readingLists.map(renderListCard)}
                </div>
              ) : (
                <p className="text-center text-muted-foreground">
                  You haven&apos;t created any reading lists yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Books in Selected List */}
        <div className="lg:col-span-2">
          {selectedListId ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  {readingLists?.find(list => list.id === selectedListId)?.name || 'Books'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingBooks ? (
                  <p className="text-center text-muted-foreground">Loading books...</p>
                ) : books && books.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {books.map(renderBookCard)}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">
                    No books in this list yet. Search for books and add them to get started!
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  Select a reading list to view its books.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
