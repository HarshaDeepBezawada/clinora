import StaffDashboard from '../ui/StaffDashboard'
import { appAuth } from '@/lib/app-auth'
import { redirect } from 'next/navigation'
import config from '@payload-config'
import { getPayload } from 'payload'

export default async function StaffPage() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/login')

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'appointments',
    overrideAccess: false,
    user,
    sort: 'appointmentAt',
    depth: 1,
    limit: 100,
  })

  const appointments = docs.map((appointment) => {
    const patient =
      typeof appointment.patient === 'object' ? appointment.patient : null
    return {
      id: appointment.id,
      reference: appointment.reference || '',
      time: new Date(appointment.appointmentAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      date: new Date(appointment.appointmentAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      }),
      patient: patient?.name || 'Patient',
      email: patient?.email || '',
      phone: appointment.contactPhone,
      service: appointment.service,
      doctor: appointment.specialist,
      intake:
        appointment.intakeStatus === 'verified'
          ? 'Verified'
          : appointment.intakeStatus === 'completed'
            ? 'Complete'
            : 'Pending Intake',
      status: formatStatus(appointment.bookingStatus),
      reportStatus:
        appointment.reportStatus === 'ready'
          ? 'Report Ready'
          : formatStatus(appointment.reportStatus),
    }
  })

  return (
    <StaffDashboard
      name={user.name || user.email}
      role={user.role || 'reception'}
      appointments={appointments}
    />
  )
}

function formatStatus(status: string) {
  return status
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ')
}
