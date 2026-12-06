import AuthPanel from './AuthPanel'
import { appAuth } from '@/lib/app-auth'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function LoginPage() {
  const user = await appAuth.currentUser()
  if (user) redirect('/staff')

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f5f7f3]">
      <div className="absolute inset-y-0 left-0 hidden w-[47%] bg-[#173f32] lg:block" />
      <div className="relative mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[0.88fr_1.12fr]">
        <section className="hidden flex-col justify-between p-14 text-white lg:flex xl:p-20">
          <Link href="/" className="flex items-center gap-3 text-lg font-bold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e6f0e9] text-[#1c674d]">
              +
            </span>
            Clinora
          </Link>
          <div className="max-w-md">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-[#a9cbbb]">
              Clinical operations, simplified
            </p>
            <h2 className="font-serif text-5xl leading-[1.08] tracking-[-0.04em]">
              Quietly powerful tools for better patient care.
            </h2>
            <p className="mt-7 max-w-sm text-base leading-7 text-[#c8d8d1]">
              One secure workspace for schedules, patient intake, care coordination, and reports.
            </p>
          </div>
          <p className="text-xs text-[#9ebcb0]">Clinora Health Systems · Private staff access</p>
        </section>
        <section className="flex items-center justify-center p-5 sm:p-10 lg:p-16">
          <div className="w-full">
            <Link href="/" className="mb-8 flex items-center justify-center gap-2 text-base font-bold text-[#173f32] lg:hidden">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#dcebe2] text-[#1c674d]">+</span>
              Clinora
            </Link>
            <AuthPanel />
            <Link href="/" className="mx-auto mt-7 block w-fit text-sm font-semibold text-[#376b58] hover:text-[#174f3a]">
              ← Return to patient booking
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
