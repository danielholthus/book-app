'use client';

import { useState } from 'react';
import { useSearchBooks } from '@/hooks/useBooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AddBookToList } from '@/components/add-book-to-list';

export function BookSearch() {
  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data, isLoading, error } = useSearchBooks({
    q: searchTerm,
    limit: 10,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchTerm(query);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Search Books</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              type="text"
              placeholder="Search for books, authors, or subjects..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={!query.trim()}>
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Loading...</p>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-red-600">
              Error: {error.message}
            </p>
          </CardContent>
        </Card>
      )}

      {data && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Found {data.numFound} results
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.docs.map((book) => (
              <Card key={book.key}>
                <CardHeader>
                  <CardTitle className="text-lg">{book.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    {book.author_name && (
                      <p>
                        <span className="font-medium">Author:</span>{' '}
                        {book.author_name.join(', ')}
                      </p>
                    )}
                    {book.first_publish_year && (
                      <p>
                        <span className="font-medium">Published:</span>{' '}
                        {book.first_publish_year}
                      </p>
                    )}
                    {book.ratings_average && (
                      <p>
                        <span className="font-medium">Rating:</span>{' '}
                        {book.ratings_average.toFixed(1)} ({book.ratings_count} ratings)
                      </p>
                    )}
                  </div>
                  <AddBookToList book={book} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
