# Book App

A social media app for book lovers, built with Next.js, Tailwind CSS, and shadcn/ui.

## Features

- **Authentication** with Supabase (email/password + Google OAuth)
- Search books using the Open Library API
- View book details and ratings
- Modern, responsive UI with Tailwind CSS
- Type-safe data fetching with React Query
- Protected routes and user profiles

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Data Fetching**: TanStack Query (React Query)
- **Authentication**: Supabase Auth
- **TypeScript**: Full type safety
- **API**: Open Library API (via Next.js API routes)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── books/
│   │       ├── search/
│   │       │   └── route.ts          # Book search API endpoint
│   │       └── [id]/
│   │           └── route.ts          # Individual book details API endpoint
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts              # OAuth callback handler
│   ├── signin/
│   │   └── page.tsx                  # Sign-in page
│   ├── layout.tsx                    # Root layout with React Query provider
│   └── page.tsx                      # Main page with book search
├── components/
│   ├── auth/
│   │   ├── auth-form.tsx             # Authentication form
│   │   ├── protected-route.tsx       # Route protection wrapper
│   │   └── user-profile.tsx          # User profile component
│   ├── ui/                           # shadcn/ui components
│   └── book-search.tsx               # Book search component
├── hooks/
│   ├── useAuth.ts                    # Authentication hooks
│   └── useBooks.ts                   # React Query hooks for book data
├── lib/
│   ├── api.ts                        # API service functions
│   ├── supabase.ts                   # Supabase client configuration
│   └── supabase-server.ts            # Supabase server configuration
├── middleware.ts                     # Authentication middleware
├── providers/
│   └── query-provider.tsx            # React Query provider
└── types/
    └── book.ts                       # TypeScript interfaces for book data
```

## API Endpoints

### Search Books
- **GET** `/api/books/search?q={query}&page={page}&limit={limit}`
- Searches for books using the Open Library API
- Parameters:
  - `q` (required): Search query
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Results per page (default: 20)

### Get Book Details
- **GET** `/api/books/{id}`
- Fetches detailed information about a specific book
- Parameters:
  - `id` (required): Open Library book ID

## Available Hooks

### Book Data
- `useSearchBooks(params)`: Search for books
- `useInfiniteSearchBooks(params)`: Infinite scroll search
- `useBookDetails(id)`: Get book details
- `usePopularBooks(limit)`: Get popular books

### Authentication
- `useUser()`: Get current user
- `useSession()`: Get current session
- `useSignIn()`: Sign in with email/password
- `useSignUp()`: Create new account
- `useSignOut()`: Sign out
- `useSignInWithGoogle()`: Sign in with Google OAuth

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up Supabase:
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Settings > API to get your project URL and anon key
   - Copy `env.example` to `.env.local` and fill in your Supabase credentials
   - Enable Google OAuth in Authentication > Providers (optional)

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Data Fetching Setup

The app uses React Query for efficient data fetching with:

- **Caching**: Automatic caching with configurable stale times
- **Background Updates**: Data refreshes in the background
- **Error Handling**: Built-in error states and retry logic
- **Loading States**: Automatic loading indicators
- **DevTools**: React Query DevTools for debugging

## Open Library API

The app proxies requests to the Open Library API through Next.js API routes, providing:

- Rate limiting protection
- Error handling
- Request/response transformation
- CORS handling

## Next Steps

- Implement book reviews and ratings
- Add social features (following, sharing)
- Create reading lists
- Add book recommendations
- User profile customization
- Book clubs and discussions
