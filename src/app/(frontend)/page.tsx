import PatientBooking from './ui/PatientBooking'
import { patientAuth } from '@/lib/patient-auth'

export default async function HomePage() {
  const patient = await patientAuth.currentUser()
  return (
    <PatientBooking
      patient={
        patient
          ? {
              name: patient.name,
              email: patient.email,
              phone: patient.phone,
              whatsapp: patient.whatsapp || '',
            }
          : null
      }
    />
  )
}
