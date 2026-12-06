import { patientAuth } from '@/lib/patient-auth'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import PatientAuthPanel from './PatientAuthPanel'

export default async function PatientLoginPage() {
  const patient = await patientAuth.currentUser()
  if (patient) redirect('/patient')

  return (
    <main className="grid min-h-screen place-items-center bg-[#f3f7f3] p-5">
      <div className="w-full">
        <Link href="/" className="mx-auto mb-8 flex w-fit items-center gap-2.5 text-lg font-bold text-[#173f32]"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#1f6b4e] text-white">+</span>Clinora</Link>
        <PatientAuthPanel />
        <Link href="/" className="mx-auto mt-7 block w-fit text-sm font-semibold text-[#376b58]">← Return to booking</Link>
      </div>
    </main>
  )
}
