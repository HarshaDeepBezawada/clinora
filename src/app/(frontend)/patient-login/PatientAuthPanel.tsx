'use client'

import { useActionState, useState } from 'react'
import {
  patientLoginAction,
  patientSignupAction,
  type PatientAuthState,
} from './actions'

const initialState: PatientAuthState = {}

export default function PatientAuthPanel() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [loginState, loginAction, loginPending] = useActionState(patientLoginAction, initialState)
  const [signupState, signupAction, signupPending] = useActionState(patientSignupAction, initialState)
  const state = mode === 'login' ? loginState : signupState

  return (
    <div className="w-full max-w-[460px] rounded-[28px] border border-[#dce4df] bg-white p-7 shadow-[0_24px_80px_rgba(23,56,44,.12)] sm:p-10">
      <div className="mb-8 flex rounded-full bg-[#f1f5f2] p-1">
        <button type="button" onClick={() => setMode('login')} className={`min-h-12 flex-1 rounded-full text-sm font-bold ${mode === 'login' ? 'bg-white text-[#184f3c] shadow-sm' : 'text-[#6d7974]'}`}>Log in</button>
        <button type="button" onClick={() => setMode('signup')} className={`min-h-12 flex-1 rounded-full text-sm font-bold ${mode === 'signup' ? 'bg-white text-[#184f3c] shadow-sm' : 'text-[#6d7974]'}`}>Create account</button>
      </div>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#2a7659]">Patient portal</p>
      <h1 className="mt-3 font-serif text-3xl tracking-[-.03em] text-[#173a2e]">{mode === 'login' ? 'Welcome back.' : 'Create your secure account.'}</h1>
      <p className="mt-3 text-sm leading-6 text-[#6d7974]">{mode === 'login' ? 'Log in to book care and view your appointments.' : 'Your account keeps your intake details and care journey connected.'}</p>
      <form action={mode === 'login' ? loginAction : signupAction} className="mt-7 space-y-4">
        {mode === 'signup' && <>
          <AuthField label="Full name" name="name" placeholder="Patient full name" />
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthField label="Phone" name="phone" type="tel" placeholder="+91 98765 43210" />
            <AuthField label="WhatsApp" name="whatsapp" type="tel" placeholder="Optional" required={false} />
          </div>
        </>}
        <AuthField label="Email" name="email" type="email" placeholder="name@example.com" />
        <AuthField label="Password" name="password" type="password" placeholder="At least 8 characters" />
        {state.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
        <button disabled={loginPending || signupPending} className="min-h-13 w-full rounded-full bg-[#1d6b4f] px-5 text-sm font-bold text-white disabled:opacity-60">{loginPending || signupPending ? 'Please wait…' : mode === 'login' ? 'Log in to patient portal' : 'Create patient account'}</button>
      </form>
      <p className="mt-6 text-center text-xs leading-5 text-[#84908b]">Your health information is private and protected.</p>
    </div>
  )
}

function AuthField({ label, name, type = 'text', placeholder, required = true }: { label: string; name: string; type?: string; placeholder: string; required?: boolean }) {
  return <label className="block"><span className="mb-2 block text-sm font-semibold text-[#29483d]">{label}</span><input required={required} name={name} type={type} placeholder={placeholder} className="min-h-12 w-full rounded-xl border border-[#dce4df] bg-[#fbfcfb] px-4 text-sm outline-none focus:border-[#3d8369] focus:ring-4 focus:ring-[#3d8369]/10" /></label>
}
