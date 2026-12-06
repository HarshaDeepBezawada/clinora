'use server'

import { appAuth } from '@/lib/app-auth'
import { redirect } from 'next/navigation'

export type AuthState = {
  error?: string
  success?: string
}

const text = (formData: FormData, key: string) =>
  String(formData.get(key) ?? '').trim()

export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, 'email').toLowerCase()
  const password = text(formData, 'password')

  if (!email || !email.includes('@') || !password) {
    return { error: 'Enter a valid work email and password.' }
  }

  try {
    await appAuth.login(email, password)
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    return {
      error: message.includes('awaiting approval')
        ? message
        : 'We could not sign you in. Check your credentials and account status.',
    }
  }

  redirect('/staff')
}

export async function requestAccessAction(
  _: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = text(formData, 'name')
  const email = text(formData, 'email').toLowerCase()
  const phone = text(formData, 'phone')
  const password = text(formData, 'password')

  if (name.length < 2) return { error: 'Enter your full name.' }
  if (!email || !email.includes('@')) return { error: 'Enter a valid work email.' }
  if (password.length < 8) return { error: 'Use at least 8 characters for your password.' }

  try {
    await appAuth.requestAccess({ name, email, phone: phone || undefined, password })
    return {
      success:
        'Request received. A clinic administrator can now approve your account in Staff accounts.',
    }
  } catch {
    return {
      error: 'We could not submit this request. The email may already be registered.',
    }
  }
}

export async function logoutAction() {
  await appAuth.logout()
  redirect('/login')
}
