import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// Create Supabase client for server-side operations
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)

      if (error) {
        console.error('Error exchanging code for session:', error)
        return NextResponse.redirect(`${new URL(request.url).origin}/auth/login?error=auth_error`)
      }

      if (data.session) {
        // Set session cookie
        const cookieStore = await cookies()

        // Store session data in a secure cookie
        cookieStore.set('supabase-auth-token', JSON.stringify({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at,
        }), {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7, // 7 days
          path: '/',
        })

        return NextResponse.redirect(`${new URL(request.url).origin}${next}`)
      }
    } catch (error) {
      console.error('Unexpected error during auth callback:', error)
      return NextResponse.redirect(`${new URL(request.url).origin}/auth/login?error=server_error`)
    }
  }

  // No code parameter, redirect to login
  return NextResponse.redirect(`${new URL(request.url).origin}/auth/login?error=no_code`)
}

export async function POST(request: Request) {
  try {
    const { code } = await request.json()

    if (!code) {
      return NextResponse.json({ error: 'No code provided' }, { status: 400 })
    }

    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      session: data.session,
      user: data.user
    })
  } catch (error) {
    console.error('Error in POST callback:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}