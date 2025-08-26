'use client';

import { useState } from 'react';
import { BookSearch } from "@/components/book-search";
import { UserProfile } from "@/components/auth/user-profile";
import { UserReadingLists } from "@/components/user-reading-lists";
import { CreateReadingList } from "@/components/create-reading-list";
import { PublicListsDiscovery } from "@/components/public-lists-discovery";
import { Button } from "@/components/ui/button";
import { Search, BookOpen, Plus, Eye } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<'search' | 'lists' | 'create' | 'discover'>('search');

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Book App</h1>
              <p className="text-muted-foreground">Discover and share your favorite books</p>
            </div>
            <UserProfile />
          </div>
          <div className="flex flex-wrap gap-1 mt-6">
            <Button
              variant={activeTab === 'search' ? 'default' : 'outline'}
              onClick={() => setActiveTab('search')}
              className="flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              Search Books
            </Button>
            <Button
              variant={activeTab === 'lists' ? 'default' : 'outline'}
              onClick={() => setActiveTab('lists')}
              className="flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              My Lists
            </Button>
            <Button
              variant={activeTab === 'create' ? 'default' : 'outline'}
              onClick={() => setActiveTab('create')}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Custom List
            </Button>
            <Button
              variant={activeTab === 'discover' ? 'default' : 'outline'}
              onClick={() => setActiveTab('discover')}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Discover
            </Button>
          </div>
        </div>
      </header>
      <main>
        {activeTab === 'search' && <BookSearch />}
        {activeTab === 'lists' && <UserReadingLists />}
        {activeTab === 'create' && <CreateReadingList onSuccess={() => setActiveTab('lists')} />}
        {activeTab === 'discover' && <PublicListsDiscovery />}
      </main>
    </div>
  );
}
