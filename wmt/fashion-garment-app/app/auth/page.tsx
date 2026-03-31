'use client'

import { useState } from 'react'
import { useSupabase } from '@/components/SupabaseProvider'
import { useRouter } from 'next/navigation'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = useSupabase()

  const handleSignIn = async () => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      router.push('/dashboard')
    } catch (err) {
      console.error('Sign in failed', err)
      alert('Sign in failed: ' + (err instanceof Error ? err.message : 'Network issue'))
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async () => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) throw error
      alert('Check your email')
    } catch (err) {
      console.error('Sign up failed', err)
      alert('Sign up failed: ' + (err instanceof Error ? err.message : 'Network issue'))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' })
      if (error) throw error
    } catch (err) {
      console.error('Google sign in failed', err)
      alert('Google sign in failed: ' + (err instanceof Error ? err.message : 'Network issue'))
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <h2 className="text-center text-3xl">Sign In</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border rounded"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border rounded"
        />
        <button onClick={handleSignIn} disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50 flex items-center justify-center">
          Sign In
        </button>
        <button onClick={handleSignUp} disabled={loading} className="w-full bg-green-600 text-white py-2 rounded disabled:opacity-50 flex items-center justify-center">
          Sign Up
        </button>
        <button onClick={handleGoogle} className="w-full bg-red-600 text-white py-2 rounded">
          Sign In with Google
        </button>
      </div>
    </div>
  )
}