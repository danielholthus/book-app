'use client';

import { useState } from 'react';
import { usePublicLists } from '@/hooks/useReadingLists';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Eye, Users, BookOpen } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function PublicListsDiscovery() {
  const [listType, setListType] = useState<'currently_reading' | 'want_to_read' | ''>('');
  const [username, setUsername] = useState('');
  const [searchParams, setSearchParams] = useState({
    listType: undefined as 'currently_reading' | 'want_to_read' | undefined,
    username: undefined as string | undefined,
  });

  const { data: publicLists, isLoading, error } = usePublicLists(searchParams);

  const handleSearch = () => {
    setSearchParams({
      listType: listType || undefined,
      username: username.trim() || undefined,
    });
  };

  const handleClear = () => {
    setListType('');
    setUsername('');
    setSearchParams({
      listType: undefined,
      username: undefined,
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.substring(0, 2).toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Discover Public Reading Lists
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">List Type</label>
              <Select value={listType} onValueChange={(value: 'currently_reading' | 'want_to_read' | '') => setListType(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Currently Reading" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="currently_reading">Currently Reading</SelectItem>
                  <SelectItem value="want_to_read">Want to Read</SelectItem>
                  <SelectItem value="custom">Custom Lists</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Username</label>
              <Input
                placeholder="Filter by username..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="flex gap-2 items-end">
              <Button onClick={handleSearch} disabled={isLoading}>
                Search
              </Button>
              <Button variant="outline" onClick={handleClear}>
                Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Loading public lists...</p>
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

      {publicLists && publicLists.length === 0 && !isLoading && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No public reading lists found matching your criteria.
            </p>
          </CardContent>
        </Card>
      )}

      {publicLists && publicLists.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Found {publicLists.length} public reading list{publicLists.length !== 1 ? 's' : ''}
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {publicLists.map((list) => (
              <Card key={list.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-1">{list.name}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Avatar className="w-6 h-6">
                          <AvatarImage src={list.user_profile?.avatar_url} />
                          <AvatarFallback className="text-xs">
                            {getInitials(list.user_profile?.display_name || list.user_profile?.username)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{list.user_profile?.display_name || list.user_profile?.username}</span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {list.list_type.replace('_', ' ')}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {list.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {list.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      <span>{list.book_count} book{list.book_count !== 1 ? 's' : ''}</span>
                    </div>
                    <span>Created {formatDate(list.created_at)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
