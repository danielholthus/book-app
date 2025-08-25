import { BookSearch } from "@/components/book-search";
import { UserProfile } from "@/components/auth/user-profile";

export default function Home() {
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
        </div>
      </header>
      <main>
        <BookSearch />
      </main>
    </div>
  );
}
