import config from '@payload-config'
import { patientAuth } from '@/lib/patient-auth'
import { getPayload } from 'payload'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { patientLogoutAction } from '../patient-login/actions'
import { ClinicalStatusBadge } from '@/components/clinical/ClinicalStatusBadge'

export default async function PatientPortalPage() {
  const patient = await patientAuth.currentUser()
  if (!patient) redirect('/patient-login')

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'appointments',
    overrideAccess: false,
    user: patient,
    where: {
      patient: { equals: patient.id },
    },
    sort: '-appointmentAt',
    depth: 0,
    limit: 50,
  })

  return (
    <main className="clinical-touch-targets min-h-screen bg-[#f3f6f3] text-[#17382c]">
      <header className="border-b border-[#dfe6e1] bg-white">
        <div className="mx-auto flex min-h-18 max-w-5xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#1f6b4e] text-white">+</span>Clinora</Link>
          <form action={patientLogoutAction}><button className="min-h-11 rounded-full border border-[#cbd7d0] px-5 text-sm font-bold text-[#35624f]">Log out</button></form>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#39755b]">Patient portal</p>
        <div className="mt-2 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><h1 className="font-serif text-4xl tracking-[-.04em]">Hello, {patient.name}.</h1><p className="mt-2 text-sm text-[#718078]">Track appointments, intake, and report status securely.</p></div>
          <Link href="/#booking" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1e694d] px-6 text-sm font-bold text-white">Book appointment</Link>
        </div>
        <section className="mt-8 space-y-4">
          {docs.map((appointment) => (
            <article key={appointment.id} className="rounded-2xl border border-[#dfe5e1] bg-white p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#3c785f]">{appointment.reference}</p><h2 className="mt-2 font-serif text-2xl">{appointment.service}</h2><p className="mt-1 text-sm text-[#718078]">{appointment.specialist}</p></div>
                <ClinicalStatusBadge label={formatStatus(appointment.bookingStatus)} className="text-xs" />
              </div>
              <div className="mt-6 grid gap-4 rounded-xl bg-[#f5f8f5] p-4 text-sm sm:grid-cols-3">
                <div><small className="text-[#7a8780]">Appointment</small><strong className="mt-1 block">{new Date(appointment.appointmentAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</strong></div>
                <div><small className="text-[#65756d]">Intake</small><ClinicalStatusBadge className="mt-2" label={appointment.intakeStatus === 'pending' ? 'Pending Intake' : formatStatus(appointment.intakeStatus)} /></div>
                <div><small className="text-[#65756d]">Report</small><ClinicalStatusBadge className="mt-2" label={appointment.reportStatus === 'ready' ? 'Report Ready' : formatStatus(appointment.reportStatus)} /></div>
              </div>
            </article>
          ))}
          {docs.length === 0 && <div className="rounded-2xl border border-dashed border-[#cbd7d0] bg-white p-12 text-center"><h2 className="font-serif text-2xl">No appointments yet</h2><p className="mt-2 text-sm text-[#718078]">Book your first visit and it will appear here.</p></div>}
        </section>
      </div>
    </main>
  )
}

function formatStatus(status: string) {
  return status
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ')
}
