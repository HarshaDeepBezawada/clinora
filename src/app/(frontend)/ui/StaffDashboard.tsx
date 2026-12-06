'use client'

import Link from 'next/link'
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { logoutAction } from '../login/actions'
import { ClinicalStatusBadge } from '@/components/clinical/ClinicalStatusBadge'
import { usePersistentTheme } from '@/hooks/usePersistentTheme'
import { updateAppointmentWorkflowAction } from '../staff/actions'

type AppointmentRow = {
  id: string
  reference: string
  time: string
  date: string
  patient: string
  email: string
  phone: string
  service: string
  doctor: string
  intake: string
  status: string
  reportStatus: string
}

export default function StaffDashboard({ name, role, appointments }: { name: string; role: string; appointments: AppointmentRow[] }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [view, setView] = useState<'schedule' | 'reports' | 'patients'>('schedule')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [selectedReport, setSelectedReport] = useState(0)
  const [toast, setToast] = useState('')
  const { darkMode, toggleDarkMode } = usePersistentTheme()
  const filtered = useMemo(
    () =>
      appointments.filter(
        (item) =>
          `${item.patient} ${item.service} ${item.doctor}`.toLowerCase().includes(search.toLowerCase()) &&
          (statusFilter === 'All statuses' || item.status === statusFilter || item.intake === statusFilter),
      ),
    [search, statusFilter],
  )
  const pendingReports = appointments.filter((item) => item.reportStatus !== 'Published').length
  const confirmedAppointments = appointments.filter((item) => item.status === 'Confirmed').length
  const attentionNeeded = appointments.filter((item) => ['Cancelled', 'No Show', 'At Risk'].includes(item.status)).length
  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2500)
  }
  const runWorkflow = (appointment: AppointmentRow, action: Parameters<typeof updateAppointmentWorkflowAction>[1]) => {
    startTransition(async () => {
      const result = await updateAppointmentWorkflowAction(appointment.id, action)
      notify(result.ok ? result.message : result.error)
      if (result.ok) router.refresh()
    })
  }

  return (
    <main className={`clinical-touch-targets min-h-screen bg-[#f3f5f2] text-[#18382d] lg:pl-64 ${darkMode ? 'clinical-dark' : ''}`}>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#173f32] p-5 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2 py-3 text-lg font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e6efe9] text-[#1d664b]">+</span>Clinora</Link>
        <p className="mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8fb3a4]">Clinical workspace</p>
        <nav className="mt-3 space-y-1">
          {[['schedule', 'Today’s schedule'], ['reports', 'Reports'], ['patients', 'Patients']].map(([id, label]) => <button key={id} aria-pressed={view === id} onClick={() => setView(id as typeof view)} className={`clinical-nav-choice min-h-12 w-full rounded-xl px-3 text-left text-sm font-semibold transition ${view === id ? 'bg-white text-[#174734]' : 'text-[#c2d4cd] hover:bg-white/10'}`}>{label}{id === 'reports' && pendingReports > 0 && <span className="float-right rounded-full bg-[#d8a04b] px-2 py-0.5 text-[10px] text-[#173f32]">{pendingReports}</span>}</button>)}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-[#a9c3b8]">Harmony Clinic</p><strong className="mt-1 block text-sm">Hyderabad centre</strong>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-[#dfe5e1] bg-white px-5 sm:px-8">
        <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#39755b]">Tuesday, 18 June</p><h1 className="mt-1 font-serif text-2xl">Good morning, {name.split(' ')[0]}.</h1></div>
        <div className="flex items-center gap-3">
          <Link href="/" className="hidden text-sm font-semibold text-[#537066] sm:block">Patient portal</Link>
          <button type="button" onClick={toggleDarkMode} className="min-h-10 rounded-full border border-[#cbd7d0] px-3 text-xs font-bold text-[#35624f]">{darkMode ? 'Light' : 'Dark'}</button>
          <div title={role} className="grid h-10 w-10 place-items-center rounded-full bg-[#e1ece6] text-xs font-bold text-[#1d674c]">{name.split(' ').map((x) => x[0]).join('').slice(0, 2)}</div>
          <form action={logoutAction}><button className="min-h-10 rounded-full border border-[#cbd7d0] px-4 text-xs font-bold text-[#35624f] hover:bg-[#f2f6f3]">Sign out</button></form>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] p-5 sm:p-8">
        <div className="mb-6 flex gap-2 overflow-x-auto lg:hidden">
          {['schedule', 'reports', 'patients'].map((id) => <button key={id} aria-pressed={view === id} onClick={() => setView(id as typeof view)} className={`clinical-nav-choice min-h-11 rounded-full px-5 text-sm font-semibold capitalize ${view === id ? 'bg-[#1e694d] text-white' : 'border border-[#d5ddd8] bg-white'}`}>{id}</button>)}
        </div>
        {view === 'schedule' && (
          <>
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ['Appointments', String(appointments.length), 'Live booking records'],
                ['Confirmed', String(confirmedAppointments), 'Ready for arrival'],
                ['Needs attention', String(attentionNeeded), 'Cancelled or no-show'],
                ['Pending reports', String(pendingReports), 'Not yet published'],
              ].map(([label, value, detail], index) => <article key={label} className="rounded-2xl border border-[#dfe5e1] bg-white p-5"><div className="flex items-start justify-between"><p className="text-xs font-semibold text-[#718078]">{label}</p><span className={`h-2 w-2 rounded-full ${['bg-[#32785c]', 'bg-[#4a8b72]', 'bg-[#ca8b34]', 'bg-[#587c9d]'][index]}`} /></div><strong className="mt-4 block font-serif text-3xl">{value}</strong><small className="mt-2 block text-[11px] text-[#73817a]">{detail}</small></article>)}
            </section>
            <section className="mt-5 overflow-hidden rounded-2xl border border-[#dfe5e1] bg-white">
              <div className="flex flex-col gap-4 border-b border-[#e2e7e3] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div><h2 className="font-serif text-xl">Clinical schedule</h2><p className="mt-1 text-xs text-[#77847e]">{appointments.length} appointments across the care team</p></div>
                <Link href="/#booking" className="inline-flex min-h-11 items-center rounded-full bg-[#1e694d] px-5 text-sm font-bold text-white">+ New appointment</Link>
              </div>
              <div className="flex flex-col gap-3 bg-[#f8faf8] p-4 sm:flex-row">
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient, service, or specialist…" className="min-h-11 flex-1 rounded-xl border border-[#dce4df] bg-white px-4 text-sm outline-none focus:border-[#3b7b61]" />
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-11 rounded-xl border border-[#dce4df] bg-white px-4 text-sm"><option>All statuses</option><option>Confirmed</option><option>Reminder Sent</option><option>In Session</option><option>Cancelled</option><option>No Show</option><option>Pending Intake</option><option>Verified</option></select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="border-y border-[#e5e9e6] bg-[#fafbfa] text-[10px] uppercase tracking-[.12em] text-[#7b8882]"><tr><th className="px-5 py-3">Time</th><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Care</th><th className="px-5 py-3">Intake</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Action</th></tr></thead>
                  <tbody>{filtered.map((item) => <tr key={item.id} className="border-b border-[#e9edea] last:border-0 hover:bg-[#fafcfa]"><td className="px-5 py-4 font-serif text-base">{item.time}<small className="block font-sans text-[9px] text-[#7b8781]">{item.date}</small></td><td className="px-5 py-4 font-semibold">{item.patient}<small className="block text-[9px] font-normal text-[#7b8781]">{item.phone}</small></td><td className="px-5 py-4"><strong className="block font-medium">{item.service}</strong><small className="text-[#7b8781]">{item.doctor}</small></td><td className="px-5 py-4"><ClinicalStatusBadge label={item.intake} /></td><td className="px-5 py-4"><ClinicalStatusBadge label={item.status} /></td><td className="px-5 py-4"><div className="flex gap-2"><button disabled={isPending} onClick={() => runWorkflow(item, 'send-reminder')} className="min-h-10 rounded-full border border-[#cbd8d1] px-3 text-xs font-bold text-[#31634f] disabled:opacity-50">Reminder</button><button disabled={isPending} onClick={() => runWorkflow(item, 'check-in')} className="min-h-10 rounded-full bg-[#e7f1eb] px-3 text-xs font-bold text-[#235f47] disabled:opacity-50">Check in</button>{item.intake !== 'Verified' && <button disabled={isPending} onClick={() => runWorkflow(item, 'verify-intake')} className="min-h-10 rounded-full bg-blue-100 px-3 text-xs font-bold text-blue-950 disabled:opacity-50">Verify intake</button>}</div></td></tr>)}</tbody>
                </table>
              </div>
              {filtered.length === 0 && <p className="p-10 text-center text-sm text-[#77847e]">No appointments match these filters.</p>}
            </section>
          </>
        )}
        {view === 'reports' && <ReportsWorkspace appointments={appointments} selected={selectedReport} setSelected={setSelectedReport} prepare={(appointment) => runWorkflow(appointment, 'prepare-report')} publish={(appointment) => runWorkflow(appointment, 'publish-report')} isPending={isPending} />}
        {view === 'patients' && <PatientDirectory appointments={appointments} query={search} setQuery={setSearch} notify={notify} />}
      </div>
      {toast && <div role="status" className="fixed bottom-5 right-5 z-40 rounded-xl bg-[#173f32] px-5 py-4 text-sm font-semibold text-white shadow-2xl">✓ {toast}</div>}
    </main>
  )
}

function ReportsWorkspace({ appointments, selected, setSelected, prepare, publish, isPending }: { appointments: AppointmentRow[]; selected: number; setSelected: (index: number) => void; prepare: (appointment: AppointmentRow) => void; publish: (appointment: AppointmentRow) => void; isPending: boolean }) {
  const report = appointments[selected] ?? appointments[0]
  if (!report) {
    return <section className="rounded-2xl border border-dashed border-[#cbd7d0] bg-white p-12 text-center"><h2 className="font-serif text-2xl">No reports to review</h2><p className="mt-2 text-sm text-[#718078]">Reports will appear here as patients book appointments.</p></section>
  }
  return (
    <section className="overflow-hidden rounded-2xl border border-[#dfe5e1] bg-white">
      <div className="flex flex-col justify-between gap-4 border-b border-[#dfe5e1] p-5 sm:flex-row sm:items-center">
        <div><h2 className="font-serif text-2xl">Report management</h2><p className="mt-1 text-xs text-[#77847e]">Review, verify, and securely publish diagnostic reports.</p></div>
        <span className="text-xs font-bold uppercase tracking-[.14em] text-[#39755b]">{pendingReportsLabel(appointments)}</span>
      </div>
      <div className="grid min-h-[600px] lg:grid-cols-[280px_1fr_300px]">
        <aside className="border-b border-[#e2e7e3] lg:border-b-0 lg:border-r">
          <p className="p-4 text-[10px] font-bold uppercase tracking-[.15em] text-[#7b8882]">Pending & recent</p>
          {appointments.map((item, index) => <button key={item.id} aria-pressed={selected === index} onClick={() => setSelected(index)} className={`clinical-list-choice w-full border-t border-[#e7ebe8] p-4 text-left ${selected === index ? 'bg-[#eef5f1] shadow-[inset_3px_0_#2b7257]' : 'hover:bg-[#fafbfa]'}`}><div className="flex items-start justify-between gap-2"><strong className="text-sm">{item.patient}</strong><ClinicalStatusBadge label={item.reportStatus === 'Pending' ? 'Pending review' : item.reportStatus} /></div><p className="mt-2 text-xs text-[#65746d]">{item.service}</p><small className="mt-1 block text-[10px] text-[#8a958f]">{item.reference}</small></button>)}
        </aside>
        <div className="bg-[#eef1ef] p-5 sm:p-8">
          <div className="mx-auto min-h-[500px] max-w-xl bg-white p-6 shadow-[0_10px_30px_rgba(30,60,47,.1)] sm:p-9">
            <div className="flex items-center justify-between border-b-2 border-[#286e53] pb-5"><div><strong className="font-serif text-xl">Clinora Diagnostics</strong><p className="mt-1 text-[10px] text-[#77847e]">Secure clinical report workspace</p></div><small className="text-right text-[9px] text-[#77847e]">REPORT ID<br/><b className="text-[#294b3e]">{report.reference}</b></small></div>
            <h3 className="my-8 text-center text-sm font-bold tracking-[.12em]">{report.service.toUpperCase()}</h3>
            {[['Patient', report.patient], ['Specialist', report.doctor], ['Appointment', `${report.date}, ${report.time}`], ['Intake verification', report.intake]].map(([label, value]) => <div key={label} className="grid grid-cols-[140px_1fr] items-center border-b border-[#e8ece9] py-4 text-xs"><span className="text-[#65756d]">{label}</span><strong>{value}</strong></div>)}
          </div>
        </div>
        <aside className="border-t border-[#e2e7e3] p-5 lg:border-l lg:border-t-0">
          <h3 className="font-serif text-xl">Publish report</h3>
          <p className="mt-2 text-xs leading-5 text-[#77847e]">Patient matched: <b className="text-[#285844]">{report.patient}</b></p>
          <div className="mt-4"><ClinicalStatusBadge label={report.reportStatus === 'Pending' ? 'Pending review' : report.reportStatus} /></div>
          <div className="mt-6 space-y-4">
            <Toggle label="Send WhatsApp & SMS" defaultChecked />
            <Toggle label="Include post-care guidelines" defaultChecked />
            <Toggle label="Schedule follow-up reminder" />
          </div>
          {report.intake !== 'Verified' && <p className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs font-semibold leading-5 text-blue-950">Front-desk intake verification is required before publishing.</p>}
          {report.reportStatus === 'Pending' && <button disabled={isPending} onClick={() => prepare(report)} className="mt-8 min-h-12 w-full rounded-full border border-[#a9bdb3] px-4 text-sm font-bold text-[#285844] disabled:opacity-50">{isPending ? 'Saving…' : 'Mark report ready'}</button>}
          <button disabled={isPending || report.intake !== 'Verified' || report.reportStatus !== 'Report Ready'} onClick={() => publish(report)} className={`${report.reportStatus === 'Pending' ? 'mt-2' : 'mt-8'} min-h-12 w-full rounded-full bg-[#1e694d] px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50`}>{report.reportStatus === 'Published' ? 'Published to patient portal' : isPending ? 'Publishing…' : 'Publish report'}</button>
        </aside>
      </div>
    </section>
  )
}

function PatientDirectory({ appointments, query, setQuery, notify }: { appointments: AppointmentRow[]; query: string; setQuery: (query: string) => void; notify: (message: string) => void }) {
  const patients = appointments.filter((item) => item.patient.toLowerCase().includes(query.toLowerCase()))
  return (
    <section className="rounded-2xl border border-[#dfe5e1] bg-white p-5 sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><h2 className="font-serif text-2xl">Patient directory</h2><p className="mt-1 text-xs text-[#77847e]">Intake, appointments, and care follow-ups in one place.</p></div>
        <button onClick={() => notify('New patient form opened')} className="min-h-11 rounded-full bg-[#1e694d] px-5 text-sm font-bold text-white">+ Add patient</button>
      </div>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by patient name…" className="mt-6 min-h-12 w-full rounded-xl border border-[#dce4df] bg-[#fafbfa] px-4 text-sm outline-none focus:border-[#3b7b61]" />
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {patients.map((item, index) => <article key={item.patient} className="rounded-2xl border border-[#e0e6e2] p-5"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#e4efe9] text-xs font-bold text-[#2b6b51]">{item.patient.split(' ').map((part) => part[0]).join('')}</span><div><h3 className="font-serif text-lg">{item.patient}</h3><p className="text-[10px] text-[#7b8882]">PT-{4800 + index} · Last visit today</p></div></div><dl className="mt-5 space-y-2 text-xs"><div className="flex justify-between"><dt className="text-[#7a8780]">Care</dt><dd className="font-semibold">{item.service}</dd></div><div className="flex justify-between"><dt className="text-[#7a8780]">Intake</dt><dd><ClinicalStatusBadge label={item.intake} /></dd></div></dl><button onClick={() => notify(`${item.patient} record opened`)} className="mt-5 min-h-10 w-full rounded-full border border-[#cad7d0] text-xs font-bold text-[#32614e]">Open patient record</button></article>)}
      </div>
      {patients.length === 0 && <p className="py-16 text-center text-sm text-[#77847e]">No patient records match your search.</p>}
    </section>
  )
}

function Toggle({ label, defaultChecked = false }: { label: string; defaultChecked?: boolean }) {
  return <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#f4f7f5] p-3 text-xs font-semibold"><input type="checkbox" defaultChecked={defaultChecked} className="h-4 w-4 accent-[#1e694d]" />{label}</label>
}

function pendingReportsLabel(appointments: AppointmentRow[]) {
  const count = appointments.filter((item) => item.reportStatus !== 'Published').length
  return `${count} ${count === 1 ? 'report' : 'reports'} awaiting publication`
}
