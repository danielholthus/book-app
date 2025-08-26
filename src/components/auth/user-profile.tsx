'use client';

import { useRouter } from 'next/navigation';
import { useUser, useSignOut } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function UserProfile() {
  const router = useRouter();
  const { data: user, isLoading } = useUser();
  const signOutMutation = useSignOut();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOutMutation.mutateAsync();
      // Redirect to sign-in page after successful sign out
      router.push('/signin');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
      <div className="flex gap-5">
        <div className="flex items-center space-x-2">
          {/* <Avatar>
            <AvatarImage src={user.user_metadata?.avatar_url} />
            <AvatarFallback>{getInitials(user.email || '')}</AvatarFallback>
          </Avatar> */}
          <div>
            <p className="text-sm font-medium leading-none">
              {user.user_metadata?.full_name || user.email}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={handleSignOut}
          disabled={signOutMutation.isPending}
          className="cursor-pointer"
        >
          {signOutMutation.isPending ? 'Signing out...' : 'Sign Out'}
        </Button>
      </div>
  );
}
