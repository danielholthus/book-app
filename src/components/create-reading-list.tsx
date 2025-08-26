'use client';

import { useState } from 'react';
import { useCreateReadingList } from '@/hooks/useReadingLists';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface CreateReadingListProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CreateReadingList({ onSuccess, onCancel }: CreateReadingListProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  
  const createListMutation = useCreateReadingList();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      return;
    }

    try {
      await createListMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        list_type: 'custom',
        is_public: isPublic,
      });
      
      // Reset form
      setName('');
      setDescription('');
      setIsPublic(false);
      
      onSuccess?.();
    } catch (error) {
      console.error('Failed to create reading list:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Reading List</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">List Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter list name..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description..."
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isPublic"
              checked={isPublic}
              onCheckedChange={setIsPublic}
            />
            <Label htmlFor="isPublic">Make this list public</Label>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={createListMutation.isPending || !name.trim()}
              className="flex-1"
            >
              {createListMutation.isPending ? 'Creating...' : 'Create List'}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={createListMutation.isPending}
              >
                Cancel
              </Button>
            )}
          </div>

          {createListMutation.isError && (
            <p className="text-red-600 text-sm">
              {createListMutation.error?.message || 'Failed to create reading list'}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
