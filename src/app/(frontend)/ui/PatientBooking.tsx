'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  useMemo,
  useState,
  useTransition,
  type ChangeEventHandler,
  type FormEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import { createAppointmentAction } from '../booking/actions'
import { patientLogoutAction } from '../patient-login/actions'
import { ClinicalStatusBadge } from '@/components/clinical/ClinicalStatusBadge'
import { usePersistentTheme } from '@/hooks/usePersistentTheme'

const services = ['Consultation', 'Dental care', 'Physiotherapy', 'Diagnostic test']
const specialists = [
  { name: 'Dr. Kavya Rao', area: 'General physician', fee: '₹700', rating: '4.9', image: true },
  { name: 'Dr. Nikhil Bose', area: 'Dental surgeon', fee: '₹900', rating: '4.8', image: false },
  { name: 'Dr. Priya Nair', area: 'Physiotherapist', fee: '₹650', rating: '4.9', image: false },
]
const slots = [
  { time: '09:00 AM', status: 'Available' },
  { time: '09:45 AM', status: 'Booked' },
  { time: '10:30 AM', status: 'Available' },
  { time: '11:15 AM', status: 'Available' },
  { time: '12:00 PM', status: 'Filling fast' },
  { time: '03:30 PM', status: 'Available' },
]

type PatientSummary = {
  name: string
  email: string
  phone: string
  whatsapp: string
}

export default function PatientBooking({ patient }: { patient: PatientSummary | null }) {
  const router = useRouter()
  const [service, setService] = useState(0)
  const [doctor, setDoctor] = useState(0)
  const [time, setTime] = useState('10:30 AM')
  const today = useMemo(() => startOfDay(new Date()), [])
  const [selectedDate, setSelectedDate] = useState(() => addDays(startOfDay(new Date()), 1))
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [stage, setStage] = useState<'booking' | 'details' | 'confirmed'>('booking')
  const [patientName, setPatientName] = useState('')
  const [appointmentStatus, setAppointmentStatus] = useState<'Confirmed' | 'Attendance confirmed' | 'Cancelled'>('Confirmed')
  const [bookingError, setBookingError] = useState('')
  const [isPending, startTransition] = useTransition()
  const { darkMode, toggleDarkMode } = usePersistentTheme()
  const [phone, setPhone] = useState(patient?.phone ?? '')
  const [whatsapp, setWhatsapp] = useState(patient?.whatsapp ?? '')
  const [sameAsMobile, setSameAsMobile] = useState(
    Boolean(patient?.phone && patient.phone === patient.whatsapp),
  )
  const [mobileSheet, setMobileSheet] = useState<'reschedule' | 'cancel' | null>(null)
  const [touchStart, setTouchStart] = useState<number | null>(null)

  if (stage === 'confirmed') {
    return (
      <main className={`clinical-touch-targets flex min-h-screen flex-col bg-[#f6f7f3] ${darkMode ? 'clinical-dark' : ''}`}>
        <PatientHeader patient={patient} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} onHome={() => setStage('booking')} />
        <div className="grid flex-1 place-items-center p-5 sm:py-10">
          <div className="w-full max-w-xl rounded-[32px] border border-[#dce4dd] bg-white p-8 text-center shadow-[0_30px_100px_rgba(26,72,53,0.1)] sm:p-12">
          <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-2xl ${appointmentStatus === 'Cancelled' ? 'bg-red-50 text-red-600' : 'bg-[#e1f0e7] text-[#1e6a4f]'}`}>{appointmentStatus === 'Cancelled' ? '×' : '✓'}</span>
          <p className={`mt-7 text-xs font-bold uppercase tracking-[0.22em] ${appointmentStatus === 'Cancelled' ? 'text-red-600' : 'text-[#2f745b]'}`}>{appointmentStatus}</p>
          <h1 className="mt-3 font-serif text-4xl tracking-[-0.04em] text-[#173d30]">{appointmentStatus === 'Cancelled' ? 'Your appointment was cancelled.' : 'Your care is scheduled.'}</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#6d7873]">
            {appointmentStatus === 'Cancelled'
              ? 'No fee has been charged. You can choose a new date whenever you are ready.'
              : `${patientName ? `${patientName}, your` : 'Your'} appointment with ${specialists[doctor].name} is reserved for ${formatLongDate(selectedDate)} at ${time}. We sent the details to your phone.`}
          </p>
          {appointmentStatus !== 'Cancelled' && <>
            <div className="mt-8 rounded-2xl bg-[#f3f7f4] p-5 text-left">
              <div className="flex justify-between text-sm"><span className="text-[#75817c]">Service</span><strong>{services[service]}</strong></div>
              <div className="mt-3 flex justify-between text-sm"><span className="text-[#75817c]">Amount due at clinic</span><strong>{specialists[doctor].fee}</strong></div>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button onClick={() => setAppointmentStatus('Attendance confirmed')} disabled={appointmentStatus === 'Attendance confirmed'} className="min-h-12 rounded-full bg-[#1d684c] px-5 text-sm font-bold text-white disabled:bg-[#7c9d8d]">{appointmentStatus === 'Attendance confirmed' ? 'Attendance confirmed' : 'Confirm attendance'}</button>
              <button onClick={() => setMobileSheet('reschedule')} className="min-h-12 rounded-full border border-[#b8c8c0] px-5 text-sm font-bold text-[#275d48] hover:bg-[#f3f7f4]">Reschedule</button>
            </div>
            <button onClick={() => setMobileSheet('cancel')} className="mt-3 min-h-12 text-sm font-semibold text-red-600">Cancel appointment</button>
            <div className="mt-6 rounded-2xl border border-[#dce4df] p-5 text-left">
              <div className="flex items-center justify-between"><div><strong className="block text-sm">Reports & care plan</strong><p className="mt-1 text-xs text-[#7b8882]">Secure documents will appear here after your visit.</p></div><ClinicalStatusBadge label="Pending visit" /></div>
            </div>
          </>}
            {appointmentStatus === 'Cancelled' && <button onClick={() => { setAppointmentStatus('Confirmed'); setStage('booking') }} className="mt-8 min-h-12 rounded-full bg-[#1d684c] px-7 text-sm font-bold text-white">Choose a new appointment</button>}
            <Link href="/" onClick={() => setStage('booking')} className="mt-5 inline-flex min-h-12 items-center justify-center px-5 text-sm font-bold text-[#2d6d53]">← Return to home</Link>
          </div>
        </div>
        {mobileSheet && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#09110d]/55 p-0 sm:items-center sm:p-5" onClick={() => setMobileSheet(null)}>
            <section
              role="dialog"
              aria-modal="true"
              aria-label={mobileSheet === 'cancel' ? 'Cancel appointment' : 'Reschedule appointment'}
              onClick={(event) => event.stopPropagation()}
              onTouchStart={(event) => setTouchStart(event.touches[0].clientY)}
              onTouchEnd={(event) => {
                if (touchStart !== null && event.changedTouches[0].clientY - touchStart > 80) setMobileSheet(null)
                setTouchStart(null)
              }}
              className="w-full max-w-lg rounded-t-[28px] bg-white p-6 shadow-2xl sm:rounded-[28px] sm:p-8"
            >
              <span className="mx-auto mb-6 block h-1.5 w-12 rounded-full bg-[#ccd6d0] sm:hidden" />
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#39755b]">Appointment action</p>
              <h2 className="mt-3 font-serif text-3xl">{mobileSheet === 'cancel' ? 'Cancel this appointment?' : 'Choose another date and time?'}</h2>
              <p className="mt-3 text-sm leading-6 text-[#718078]">{mobileSheet === 'cancel' ? 'Your slot will be released immediately. No fee will be charged.' : 'Your current slot remains reserved until you confirm a replacement.'}</p>
              <div className="mt-7 grid gap-2 sm:grid-cols-2">
                <button onClick={() => setMobileSheet(null)} className="min-h-12 rounded-full border border-[#c7d3cd] text-sm font-bold text-[#35624f]">Keep appointment</button>
                <button onClick={() => { if (mobileSheet === 'cancel') setAppointmentStatus('Cancelled'); else setStage('booking'); setMobileSheet(null) }} className={`min-h-12 rounded-full text-sm font-bold text-white ${mobileSheet === 'cancel' ? 'bg-red-600' : 'bg-[#1d684c]'}`}>{mobileSheet === 'cancel' ? 'Yes, cancel' : 'Select new slot'}</button>
              </div>
              <p className="mt-5 text-center text-[10px] text-[#8a958f] sm:hidden">Swipe down to close</p>
            </section>
          </div>
        )}
      </main>
    )
  }

  if (stage === 'details') {
    const submitDetails = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const formData = new FormData(event.currentTarget)
      const selectedTime = time.match(/(\d+):(\d+)\s(AM|PM)/)
      if (!selectedTime) return
      const appointmentAt = new Date(selectedDate)
      let hour = Number(selectedTime[1])
      if (selectedTime[3] === 'PM' && hour !== 12) hour += 12
      if (selectedTime[3] === 'AM' && hour === 12) hour = 0
      appointmentAt.setHours(hour, Number(selectedTime[2]), 0, 0)
      setBookingError('')
      startTransition(async () => {
        const result = await createAppointmentAction({
          service: services[service],
          specialist: specialists[doctor].name,
          appointmentAt: appointmentAt.toISOString(),
          contactPhone: String(formData.get('phone') ?? ''),
          whatsapp: String(formData.get('whatsapp') ?? ''),
          symptoms: String(formData.get('symptoms') ?? ''),
          consent: formData.get('consent') === 'on',
        })
        if (!result.ok) {
          setBookingError(result.error)
          return
        }
        setPatientName(String(formData.get('fullName') ?? '').trim())
        setAppointmentStatus('Confirmed')
        setStage('confirmed')
        router.refresh()
      })
    }

    if (!patient) {
      return (
        <main className={`clinical-touch-targets flex min-h-screen flex-col bg-[#f4f7f3] text-[#17382c] ${darkMode ? 'clinical-dark' : ''}`}>
          <PatientHeader patient={patient} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} onHome={() => setStage('booking')} />
          <div className="grid flex-1 place-items-center p-5">
            <div className="w-full max-w-lg rounded-[28px] border border-[#dbe4de] bg-white p-8 text-center shadow-[0_24px_80px_rgba(28,74,56,.08)] sm:p-11">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#e5f0e9] text-xl text-[#24664b]">+</span>
              <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-[#36755b]">Patient account required</p>
              <h1 className="mt-3 font-serif text-3xl">Log in to continue securely.</h1>
              <p className="mt-3 text-sm leading-6 text-[#718078]">Your account connects this booking and intake to the staff portal while keeping your health details private.</p>
              <Link href="/patient-login" className="mt-7 inline-flex min-h-13 w-full items-center justify-center rounded-full bg-[#1d684c] px-6 text-sm font-bold text-white">Log in or create patient account</Link>
              <button onClick={() => setStage('booking')} className="mt-3 min-h-11 text-sm font-bold text-[#376b58]">Back to appointment</button>
            </div>
          </div>
        </main>
      )
    }

    return (
      <main className={`clinical-touch-targets min-h-screen bg-[#f4f7f3] text-[#17382c] ${darkMode ? 'clinical-dark' : ''}`}>
        <PatientHeader patient={patient} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} onHome={() => setStage('booking')} />
        <div className="mx-auto max-w-4xl px-5 py-10 sm:py-16">
          <button onClick={() => setStage('booking')} className="mb-6 min-h-11 text-sm font-bold text-[#2d6d53]">← Back to date & time</button>
          <div className="grid overflow-hidden rounded-[28px] border border-[#dbe4de] bg-white shadow-[0_24px_80px_rgba(28,74,56,.08)] lg:grid-cols-[1fr_300px]">
            <form onSubmit={submitDetails} className="p-6 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#36755b]">Pre-visit intake</p>
              <h1 className="mt-3 font-serif text-3xl tracking-[-.03em]">Almost there.</h1>
              <p className="mt-3 text-sm leading-6 text-[#718078]">Complete your details so the care team can prepare for your visit.</p>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field label="Full name" name="fullName" placeholder="Patient full name" defaultValue={patient.name} />
                <Field
                  label="Mobile number"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(event) => {
                    const nextPhone = event.target.value
                    setPhone(nextPhone)
                    if (sameAsMobile) setWhatsapp(nextPhone)
                  }}
                />
                <label>
                  <span className="mb-2 flex min-h-6 items-center justify-between gap-3 text-sm font-semibold">
                    <span>WhatsApp number</span>
                    <span className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#2d6d53]">
                      <input
                        type="checkbox"
                        checked={sameAsMobile}
                        onChange={(event) => {
                          const checked = event.target.checked
                          setSameAsMobile(checked)
                          if (checked) setWhatsapp(phone)
                        }}
                        className="h-4 w-4 accent-[#1f694d]"
                      />
                      Same as mobile
                    </span>
                  </span>
                  <input
                    required
                    name="whatsapp"
                    type="tel"
                    value={whatsapp}
                    onChange={(event) => setWhatsapp(event.target.value)}
                    readOnly={sameAsMobile}
                    placeholder="+91 98765 43210"
                    className="min-h-12 w-full rounded-xl border border-[#dbe3de] bg-[#fbfcfb] px-4 text-sm outline-none read-only:bg-[#eef2ef] focus:border-[#33775c] focus:ring-4 focus:ring-[#33775c]/10"
                  />
                </label>
                <Field label="Email address" name="email" type="email" placeholder="name@example.com" defaultValue={patient.email} readOnly />
              </div>
              <label className="mt-5 block">
                <span className="mb-2 block text-sm font-semibold">Chief complaint or symptoms</span>
                <textarea required name="symptoms" rows={4} placeholder="Briefly tell us what brings you in today…" className="w-full rounded-xl border border-[#dbe3de] bg-[#fbfcfb] p-4 text-sm outline-none focus:border-[#33775c] focus:ring-4 focus:ring-[#33775c]/10" />
              </label>
              <label className="mt-5 block rounded-xl border border-dashed border-[#b9c9c0] bg-[#f8faf8] p-4">
                <span className="block text-sm font-semibold">Prior prescription or report <small className="font-normal text-[#7d8b84]">(optional)</small></span>
                <input name="attachment" type="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-3 block w-full text-xs text-[#617269] file:mr-3 file:rounded-full file:border-0 file:bg-[#e4efe8] file:px-4 file:py-2 file:font-bold file:text-[#245e47]" />
              </label>
              <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-[#596b63]">
                <input required name="consent" type="checkbox" className="mt-1 h-4 w-4 accent-[#1f694d]" />
                <span>I confirm these details are accurate and consent to clinical assessment and appointment communication.</span>
              </label>
              {bookingError && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{bookingError}</p>}
              <button disabled={isPending} className="mt-7 min-h-13 w-full rounded-full bg-[#1d684c] px-6 text-sm font-bold text-white hover:bg-[#15563e] disabled:opacity-60">{isPending ? 'Confirming securely…' : 'Submit intake & confirm slot'}</button>
            </form>
            <aside className="border-t border-[#dfe6e1] bg-[#173f32] p-6 text-white lg:border-l lg:border-t-0 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#a7c6b8]">Appointment summary</p>
              <h2 className="mt-5 font-serif text-2xl">{specialists[doctor].name}</h2>
              <p className="mt-1 text-sm text-[#bdd2c9]">{specialists[doctor].area}</p>
              <dl className="mt-8 space-y-5 text-sm">
                <SummaryRow label="Service" value={services[service]} />
                <SummaryRow label="Date" value={formatLongDate(selectedDate)} />
                <SummaryRow label="Time" value={time} />
                <SummaryRow label="Fee" value={specialists[doctor].fee} />
              </dl>
              <p className="mt-8 border-t border-white/15 pt-5 text-xs leading-5 text-[#a9c4b8]">Your information is encrypted and only available to the clinic care team.</p>
            </aside>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={`clinical-touch-targets min-h-screen bg-[#fbfcf9] text-[#17382c] ${darkMode ? 'clinical-dark' : ''}`}>
      <PatientHeader patient={patient} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} onHome={() => setStage('booking')} />

      <section className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
        <div>
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-[#2b7658]">Thoughtful care, made simple</p>
          <h1 className="max-w-2xl font-serif text-5xl leading-[.98] tracking-[-0.055em] text-[#173d30] sm:text-6xl lg:text-7xl">
            Book care that fits <span className="italic text-[#2f775a]">your life.</span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-[#68756f]">
            Choose your specialist, find a time that works, and complete your intake—all in a few easy steps.
          </p>
          <div className="mt-7 flex flex-wrap gap-5 text-xs font-semibold text-[#52645c]">
            <span className="flex items-center gap-2"><Check /> Doctors you can trust</span>
            <span className="flex items-center gap-2"><Check /> No hidden charges</span>
          </div>
        </div>
        <div className="relative mx-auto aspect-[1.17/1] w-full max-w-[570px] overflow-hidden rounded-[36px] bg-[#dfe9e3]">
          <Image src="/clinician.png" alt="Clinora healthcare specialist" fill priority unoptimized className="object-cover object-top" sizes="(max-width: 1024px) 90vw, 45vw" />
          <div className="absolute bottom-5 right-5 rounded-2xl bg-white/95 px-5 py-4 shadow-xl backdrop-blur">
            <strong className="block font-serif text-xl text-[#184733]">4.9 average rating</strong>
            <span className="mt-1 block text-xs text-[#6b7871]">Trusted by 8,000+ patients</span>
          </div>
        </div>
      </section>

      <section id="booking" className="border-t border-[#e5eae6] bg-white">
        <div className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:py-16">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#34755b]">Book your visit</p><h2 className="mt-2 font-serif text-3xl tracking-[-0.03em] sm:text-4xl">Care, selected around you.</h2></div>
            <p className="hidden max-w-sm text-right text-sm leading-6 text-[#718079] md:block">Your selection is held while you complete the form. No payment is taken today.</p>
          </div>

          <Step number="01" title="Choose a service">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((item, index) => (
                <button key={item} aria-pressed={service === index} onClick={() => setService(index)} className={`clinical-choice min-h-14 rounded-xl border px-5 text-left text-sm font-semibold transition ${service === index ? 'border-[#287154] bg-[#edf5f0] text-[#18543d] shadow-[inset_0_0_0_1px_#287154]' : 'border-[#dfe6e1] hover:border-[#8eaa9d]'}`}>{item}</button>
              ))}
            </div>
          </Step>

          <Step number="02" title="Who would you like to see?">
            <div className="grid gap-3 lg:grid-cols-3">
              {specialists.map((item, index) => (
                <button key={item.name} aria-pressed={doctor === index} onClick={() => setDoctor(index)} className={`clinical-choice relative flex min-h-32 items-center gap-4 rounded-2xl border p-4 text-left transition ${doctor === index ? 'border-[#277052] bg-[#f7faf8] shadow-[inset_0_0_0_1px_#277052]' : 'border-[#e0e6e2] hover:border-[#9ab0a5]'}`}>
                  {item.image ? <Image src="/clinician.png" alt={item.name} width={76} height={88} unoptimized className="h-22 w-19 rounded-xl object-cover object-top" /> : <span className={`grid h-22 w-19 shrink-0 place-items-center rounded-xl text-2xl font-serif ${index === 1 ? 'bg-[#e4eee9] text-[#2f6e56]' : 'bg-[#ece7de] text-[#78654f]'}`}>{item.name.split(' ').at(-1)?.[0]}</span>}
                  <span><small className="text-[#be852d]">★ {item.rating}</small><strong className="mt-1 block font-serif text-lg">{item.name}</strong><span className="mt-1 block text-xs text-[#718079]">{item.area}</span><b className="mt-3 block text-sm">{item.fee} <small className="font-normal text-[#839088]">/ visit</small></b></span>
                  {doctor === index && <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-[#246b4e] text-xs text-white">✓</span>}
                </button>
              ))}
            </div>
          </Step>

          <Step number="03" title="Pick a date & time">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
              <Calendar
                today={today}
                selectedDate={selectedDate}
                visibleMonth={visibleMonth}
                onMonthChange={setVisibleMonth}
                onSelect={setSelectedDate}
              />
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div><p className="text-xs font-bold uppercase tracking-[.15em] text-[#47735f]">Available times</p><p className="mt-1 text-sm text-[#728078]">{formatLongDate(selectedDate)}</p></div>
                  <span className="rounded-full bg-[#e8f1eb] px-3 py-1 text-[10px] font-bold text-[#28634b]">Local time</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {slots.map((slot) => {
                    const booked = slot.status === 'Booked'
                    return <button key={slot.time} aria-pressed={time === slot.time && !booked} disabled={booked} onClick={() => setTime(slot.time)} className={`clinical-choice min-h-14 rounded-xl border px-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:bg-[#f1f2f1] disabled:text-[#9aa39e] ${time === slot.time && !booked ? 'border-[#236d4f] bg-[#edf5f0] text-[#15523a] shadow-[inset_0_0_0_1px_#236d4f]' : 'border-[#dfe6e1]'}`}><span className="block">{slot.time}</span><small className={`mt-1 block text-[9px] font-medium ${slot.status === 'Filling fast' ? 'text-amber-700' : booked ? 'text-[#9aa39e]' : 'text-emerald-700'}`}>{slot.status}</small></button>
                  })}
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-[10px] text-[#748078]">
                  <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" />Available</span>
                  <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-amber-500" />Filling fast</span>
                  <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#b8c0bc]" />Booked</span>
                </div>
              </div>
            </div>
          </Step>

          <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-[24px] bg-[#173f32] p-6 text-white sm:flex-row sm:px-8">
            <div><p className="text-xs text-[#a9c5b8]">Your appointment</p><strong className="mt-1 block font-serif text-xl">{specialists[doctor].name} · {formatLongDate(selectedDate)} · {time}</strong></div>
            <button onClick={() => setStage('details')} className="min-h-13 w-full rounded-full bg-white px-7 text-sm font-bold text-[#174b37] transition hover:bg-[#edf5f0] sm:w-auto">Continue to patient details <span className="ml-2">→</span></button>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-[#f2f5f1] px-5 py-14 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#39755d]">Healthcare without the hassle</p>
        <h2 className="mx-auto mt-3 max-w-xl font-serif text-3xl tracking-[-0.03em]">One calm, connected care experience.</h2>
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
          {['Choose your care', 'Complete intake securely', 'Arrive ready'].map((item, index) => <div key={item} className="rounded-2xl bg-white p-6 text-left"><span className="text-xs font-bold text-[#3a785e]">0{index + 1}</span><h3 className="mt-4 font-serif text-xl">{item}</h3><p className="mt-2 text-sm leading-6 text-[#738078]">Simple guidance keeps every step clear, private, and easy to complete.</p></div>)}
        </div>
      </section>
    </main>
  )
}

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return <section className="grid gap-5 border-t border-[#e6ebe7] py-8 lg:grid-cols-[220px_1fr]"><div><span className="text-xs font-bold text-[#418066]">{number}</span><h3 className="mt-2 font-serif text-xl">{title}</h3></div><div>{children}</div></section>
}

function LogoMark() {
  return <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#1f6b4e] text-base text-white">+</span>
}

function PatientHeader({ patient, darkMode, onToggleDarkMode, onHome }: { patient: PatientSummary | null; darkMode: boolean; onToggleDarkMode: () => void; onHome: () => void }) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#e7ebe7] bg-[#fbfcf9]/95 text-[#17382c] backdrop-blur">
      <div className="mx-auto flex h-18 max-w-[1320px] items-center justify-between px-5 sm:px-8">
        <Link href="/" onClick={onHome} className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
          <LogoMark /> Clinora
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-[#5f6d67] md:flex">
          <Link href="/" onClick={onHome} className="font-semibold text-[#1d5f47]">Home</Link>
          <Link href="/#booking" onClick={onHome} className="hover:text-[#1d5f47]">Book care</Link>
          <Link href="/#how-it-works" onClick={onHome} className="hover:text-[#1d5f47]">How it works</Link>
          {patient ? <><Link href="/patient" className="font-semibold text-[#1d5f47]">{patient.name}</Link><form action={patientLogoutAction}><button className="rounded-full border border-[#c7d3cd] px-5 py-2.5 font-semibold text-[#264c3d]">Log out</button></form></> : <Link href="/patient-login" className="rounded-full border border-[#c7d3cd] px-5 py-2.5 font-semibold text-[#264c3d] hover:border-[#2d7056]">Patient log in</Link>}
          <Link href="/login" className="text-xs text-[#68756f] hover:text-[#1d5f47]">Staff</Link>
          <button type="button" onClick={onToggleDarkMode} className="min-h-12 rounded-full border border-[#c7d3cd] px-4 text-xs font-bold text-[#264c3d]" aria-label="Toggle dark mode">{darkMode ? 'Light mode' : 'Dark mode'}</button>
        </nav>
        <div className="flex items-center gap-2 md:hidden">
          <Link href="/" onClick={onHome} className="text-sm font-bold text-[#246348]">Home</Link>
          <button type="button" onClick={onToggleDarkMode} className="min-h-12 rounded-full border border-[#c7d3cd] px-3 text-xs font-bold">{darkMode ? 'Light' : 'Dark'}</button>
          <Link href={patient ? '/patient' : '/patient-login'} className="text-sm font-bold text-[#246348]">{patient ? 'My care' : 'Log in'}</Link>
        </div>
      </div>
    </header>
  )
}

function Check() {
  return <span className="grid h-5 w-5 place-items-center rounded-full bg-[#e1eee7] text-[10px] text-[#236b4d]">✓</span>
}

function Calendar({
  today,
  selectedDate,
  visibleMonth,
  onMonthChange,
  onSelect,
}: {
  today: Date
  selectedDate: Date
  visibleMonth: Date
  onMonthChange: (date: Date) => void
  onSelect: (date: Date) => void
}) {
  const days = calendarDays(visibleMonth)
  const currentMonth = visibleMonth.getMonth()
  const isCurrentMonth =
    visibleMonth.getFullYear() === today.getFullYear() &&
    visibleMonth.getMonth() === today.getMonth()

  return (
    <div className="rounded-2xl border border-[#dfe6e1] p-2 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <button
          aria-label="Previous month"
          disabled={isCurrentMonth}
          onClick={() => onMonthChange(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-[#dce4df] text-lg disabled:cursor-not-allowed disabled:opacity-25"
        >
          ‹
        </button>
        <strong className="font-serif text-lg">{visibleMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong>
        <button
          aria-label="Next month"
          onClick={() => onMonthChange(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-[#dce4df] text-lg"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-[9px] font-bold uppercase tracking-[.1em] text-[#87938d]">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day} className="py-2">{day}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {days.map((day) => {
          const past = day < today
          const outside = day.getMonth() !== currentMonth
          const selected = sameDay(day, selectedDate)
          return (
            <button
              key={day.toISOString()}
              type="button"
              aria-label={day.toLocaleDateString('en-IN', { dateStyle: 'full' })}
              aria-pressed={selected}
              disabled={past}
              onClick={() => onSelect(day)}
              className={`relative aspect-square min-h-12 rounded-lg text-xs font-semibold transition ${selected ? 'bg-[#1f694d] text-white' : past ? 'cursor-not-allowed text-[#c3c9c5] line-through' : outside ? 'text-[#aeb8b2] hover:bg-[#f0f4f1]' : 'text-[#385347] hover:bg-[#eaf2ed]'}`}
            >
              {day.getDate()}
              {sameDay(day, today) && <span className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${selected ? 'bg-white' : 'bg-[#1f694d]'}`} />}
            </button>
          )
        })}
      </div>
      <p className="mt-4 text-[10px] leading-5 text-[#7b8882]">Past dates are unavailable. Use the arrows to view future months.</p>
    </div>
  )
}

function Field({ label, name, type = 'text', placeholder, defaultValue, value, onChange, readOnly = false }: { label: string; name: string; type?: string; placeholder: string; defaultValue?: string; value?: string; onChange?: ChangeEventHandler<HTMLInputElement>; readOnly?: boolean }) {
  return <label><span className="mb-2 block text-sm font-semibold">{label}</span><input required name={name} type={type} placeholder={placeholder} defaultValue={value === undefined ? defaultValue : undefined} value={value} onChange={onChange} readOnly={readOnly} className="min-h-12 w-full rounded-xl border border-[#dbe3de] bg-[#fbfcfb] px-4 text-sm outline-none read-only:bg-[#eef2ef] focus:border-[#33775c] focus:ring-4 focus:ring-[#33775c]/10" /></label>
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 border-b border-white/10 pb-4"><dt className="text-[#a9c4b8]">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addDays(date: Date, amount: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function calendarDays(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = addDays(first, -first.getDay())
  return Array.from({ length: 42 }, (_, index) => addDays(start, index))
}

function formatLongDate(date: Date) {
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
