'use server'

import config from '@payload-config'
import { appAuth } from '@/lib/app-auth'
import { getPayload } from 'payload'

type StaffWorkflowAction =
  | 'send-reminder'
  | 'check-in'
  | 'verify-intake'
  | 'prepare-report'
  | 'publish-report'

export type StaffWorkflowResult =
  | { ok: true; message: string }
  | { ok: false; error: string }

const actionUpdates = {
  'send-reminder': { bookingStatus: 'reminder-sent' as const },
  'check-in': { bookingStatus: 'in-session' as const },
  'verify-intake': { intakeStatus: 'verified' as const },
  'prepare-report': { reportStatus: 'ready' as const },
  'publish-report': { reportStatus: 'published' as const },
}

export async function updateAppointmentWorkflowAction(
  appointmentId: string,
  action: StaffWorkflowAction,
): Promise<StaffWorkflowResult> {
  const user = await appAuth.currentUser()
  if (!user) return { ok: false, error: 'Your staff session has expired. Please sign in again.' }
  if (!appointmentId.trim() || !(action in actionUpdates)) {
    return { ok: false, error: 'This appointment action is not valid.' }
  }

  try {
    const payload = await getPayload({ config })

    if (action === 'publish-report') {
      const appointment = await payload.findByID({
        collection: 'appointments',
        id: appointmentId,
        overrideAccess: false,
        user,
        depth: 0,
      })
      if (appointment.intakeStatus !== 'verified' || appointment.reportStatus !== 'ready') {
        return {
          ok: false,
          error: 'Verify the intake and mark the report ready before publishing.',
        }
      }
    }

    await payload.update({
      collection: 'appointments',
      id: appointmentId,
      overrideAccess: false,
      user,
      data: actionUpdates[action],
    })

    const messages: Record<StaffWorkflowAction, string> = {
      'send-reminder': 'Reminder status saved.',
      'check-in': 'Patient checked in.',
      'verify-intake': 'Intake verified by front desk.',
      'prepare-report': 'Report marked ready for publishing.',
      'publish-report': 'Report published to the patient portal.',
    }
    return { ok: true, message: messages[action] }
  } catch {
    return { ok: false, error: 'We could not update this appointment. Please try again.' }
  }
}
