'use server'

import config from '@payload-config'
import { patientAuth } from '@/lib/patient-auth'
import { getPayload } from 'payload'

const services = ['Consultation', 'Dental care', 'Physiotherapy', 'Diagnostic test']
const specialists = ['Dr. Kavya Rao', 'Dr. Nikhil Bose', 'Dr. Priya Nair']

export type BookingInput = {
  service: string
  specialist: string
  appointmentAt: string
  contactPhone: string
  whatsapp?: string
  symptoms: string
  consent: boolean
}

export async function createAppointmentAction(
  input: BookingInput,
): Promise<{ ok: true; reference: string } | { ok: false; error: string }> {
  const patient = await patientAuth.currentUser()
  if (!patient) return { ok: false, error: 'Please log in before confirming your appointment.' }

  if (!services.includes(input.service) || !specialists.includes(input.specialist)) {
    return { ok: false, error: 'Choose a valid service and specialist.' }
  }
  const appointmentAt = new Date(input.appointmentAt)
  if (!Number.isFinite(appointmentAt.getTime()) || appointmentAt < new Date()) {
    return { ok: false, error: 'Choose a future appointment date and time.' }
  }
  if (input.contactPhone.trim().length < 8 || input.symptoms.trim().length < 3 || !input.consent) {
    return { ok: false, error: 'Complete the required intake information and consent.' }
  }

  try {
    const payload = await getPayload({ config })
    const reference = `CL-${Date.now().toString(36).toUpperCase()}`
    const appointment = await payload.create({
      collection: 'appointments',
      overrideAccess: false,
      user: patient,
      data: {
        reference,
        patient: patient.id,
        service: input.service as 'Consultation',
        specialist: input.specialist as 'Dr. Kavya Rao',
        appointmentAt: appointmentAt.toISOString(),
        contactPhone: input.contactPhone.trim(),
        whatsapp: input.whatsapp?.trim() || undefined,
        symptoms: input.symptoms.trim(),
        consent: true,
        intakeStatus: 'completed',
        bookingStatus: 'confirmed',
        reportStatus: 'pending',
      },
    })

    return { ok: true, reference: appointment.reference || reference }
  } catch {
    return {
      ok: false,
      error: 'We could not confirm this appointment. Please review the details and try again.',
    }
  }
}
