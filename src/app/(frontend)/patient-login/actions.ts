'use server'

import { patientAuth } from '@/lib/patient-auth'
import { redirect } from 'next/navigation'

export type PatientAuthState = {
  error?: string
}

const text = (formData: FormData, key: string) => String(formData.get(key) ?? '').trim()

export async function patientLoginAction(
  _: PatientAuthState,
  formData: FormData,
): Promise<PatientAuthState> {
  const email = text(formData, 'email').toLowerCase()
  const password = text(formData, 'password')
  if (!email.includes('@') || !password) return { error: 'Enter your email and password.' }

  try {
    await patientAuth.login(email, password)
  } catch {
    return { error: 'The email or password is incorrect.' }
  }
  redirect('/#booking')
}

export async function patientSignupAction(
  _: PatientAuthState,
  formData: FormData,
): Promise<PatientAuthState> {
  const name = text(formData, 'name')
  const phone = text(formData, 'phone')
  const whatsapp = text(formData, 'whatsapp')
  const email = text(formData, 'email').toLowerCase()
  const password = text(formData, 'password')

  if (name.length < 2) return { error: 'Enter the patient’s full name.' }
  if (phone.length < 8) return { error: 'Enter a valid phone number.' }
  if (!email.includes('@')) return { error: 'Enter a valid email address.' }
  if (password.length < 8) return { error: 'Use at least 8 characters for your password.' }

  try {
    await patientAuth.signup({ name, phone, whatsapp: whatsapp || undefined, email, password })
  } catch {
    return { error: 'An account with this email may already exist.' }
  }
  redirect('/#booking')
}

export async function patientLogoutAction() {
  await patientAuth.logout()
  redirect('/')
}
