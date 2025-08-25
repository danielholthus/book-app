import { AuthForm } from '@/components/auth/auth-form';

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to Book App</h1>
          <p className="text-muted-foreground">
            Sign in to discover and share your favorite books
          </p>
        </div>
        <AuthForm mode="signin" />
      </div>
    </div>
  );
}
