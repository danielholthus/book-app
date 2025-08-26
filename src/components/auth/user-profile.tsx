'use client';

import { useRouter } from 'next/navigation';
import { useUser, useSignOut } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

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

  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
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
