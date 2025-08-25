import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Redirect to the main page (which contains the book search)
      const forwardedHost = request.headers.get('x-forwarded-host');
      const redirectUrl = forwardedHost
        ? `https://${forwardedHost}/`
        : `${origin}/`;
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Return the user to an error page with instructions
  const errorUrl = `${origin}/auth/auth-code-error`;
  return NextResponse.redirect(errorUrl);
}
