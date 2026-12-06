'use client'

import { useActionState, useState } from 'react'
import { loginAction, requestAccessAction, type AuthState } from './actions'

const initialState: AuthState = {}

export default function AuthPanel() {
  const [mode, setMode] = useState<'login' | 'request'>('login')
  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, initialState)
  const [requestState, requestFormAction, requestPending] = useActionState(
    requestAccessAction,
    initialState,
  )
  const state = mode === 'login' ? loginState : requestState
  const pending = mode === 'login' ? loginPending : requestPending

  return (
    <div className="w-full max-w-[440px] rounded-[28px] border border-[#dce4df] bg-white p-7 shadow-[0_24px_80px_rgba(23,56,44,0.12)] sm:p-10">
      <div className="mb-8 flex rounded-full bg-[#f1f5f2] p-1">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`min-h-11 flex-1 rounded-full text-sm font-semibold transition ${mode === 'login' ? 'bg-white text-[#184f3c] shadow-sm' : 'text-[#6d7974]'}`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setMode('request')}
          className={`min-h-11 flex-1 rounded-full text-sm font-semibold transition ${mode === 'request' ? 'bg-white text-[#184f3c] shadow-sm' : 'text-[#6d7974]'}`}
        >
          Request access
        </button>
      </div>

      <div className="mb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#2a7659]">
          Secure staff portal
        </p>
        <h1 className="font-serif text-3xl tracking-[-0.03em] text-[#173a2e]">
          {mode === 'login' ? 'Welcome back.' : 'Join your clinic workspace.'}
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#6d7974]">
          {mode === 'login'
            ? 'Sign in with your approved staff account to manage today’s patient care.'
            : 'Submit your details. A clinic administrator will review and approve access.'}
        </p>
      </div>

      <form action={mode === 'login' ? loginFormAction : requestFormAction} className="space-y-4">
        {mode === 'request' && (
          <>
            <Field label="Full name" name="name" autoComplete="name" placeholder="Nina Patel" />
            <Field
              label="Phone number"
              name="phone"
              autoComplete="tel"
              placeholder="+91 98765 43210"
            />
          </>
        )}
        <Field
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@clinic.com"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          placeholder="At least 8 characters"
        />

        {state.error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800">
            {state.success}
          </p>
        )}

        <button
          disabled={pending}
          className="mt-2 min-h-13 w-full rounded-full bg-[#1d6b4f] px-5 text-sm font-bold text-white transition hover:bg-[#15573f] disabled:cursor-wait disabled:opacity-60"
        >
          {pending
            ? 'Please wait…'
            : mode === 'login'
              ? 'Sign in to staff portal'
              : 'Submit access request'}
        </button>
      </form>
      <p className="mt-6 text-center text-xs leading-5 text-[#84908b]">
        Protected by encrypted sessions and role-based access.
      </p>
    </div>
  )
}

function Field({
  label,
  name,
  type = 'text',
  autoComplete,
  placeholder,
}: {
  label: string
  name: string
  type?: string
  autoComplete?: string
  placeholder?: string
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#29483d]">{label}</span>
      <input
        required={name !== 'phone'}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="min-h-12 w-full rounded-xl border border-[#dce4df] bg-[#fbfcfb] px-4 text-sm text-[#193b2f] outline-none transition placeholder:text-[#a0aaa6] focus:border-[#3d8369] focus:ring-4 focus:ring-[#3d8369]/10"
      />
    </label>
  )
}
