import type { Access, CollectionConfig } from 'payload'

const appointmentAccess: Access = ({ req }) => {
  if (req.user?.collection === 'admins' || req.user?.collection === 'staff-users') return true
  if (req.user?.collection === 'patients') return { patient: { equals: req.user.id } }
  return false
}

const isStaff = ({ req }: { req: { user?: { collection?: string } | null } }) =>
  req.user?.collection === 'admins' || req.user?.collection === 'staff-users'

export const Appointments: CollectionConfig = {
  slug: 'appointments',
  admin: {
    group: 'Clinical operations',
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'patient', 'appointmentAt', 'service', 'bookingStatus'],
  },
  access: {
    create: ({ req }) => req.user?.collection === 'patients' || req.user?.collection === 'admins',
    read: appointmentAccess,
    update: appointmentAccess,
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (operation === 'create' && data) {
          if (!data.reference) {
            data.reference = `CL-${Date.now().toString(36).toUpperCase()}`
          }
          if (req.user?.collection === 'patients') {
            data.patient = req.user.id
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'reference',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: {
        create: () => false,
        update: () => false,
      },
    },
    {
      name: 'patient',
      type: 'relationship',
      relationTo: 'patients',
      required: true,
      index: true,
      access: {
        create: ({ req }) =>
          req.user?.collection === 'patients' ||
          req.user?.collection === 'admins' ||
          req.user?.collection === 'staff-users',
        update: isStaff,
      },
    },
    {
      name: 'service',
      type: 'select',
      required: true,
      options: ['Consultation', 'Dental care', 'Physiotherapy', 'Diagnostic test'],
    },
    {
      name: 'specialist',
      type: 'select',
      required: true,
      options: ['Dr. Kavya Rao', 'Dr. Nikhil Bose', 'Dr. Priya Nair'],
    },
    {
      name: 'appointmentAt',
      type: 'date',
      required: true,
      index: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'contactPhone',
      type: 'text',
      required: true,
    },
    {
      name: 'whatsapp',
      type: 'text',
    },
    {
      name: 'symptoms',
      type: 'textarea',
      required: true,
    },
    {
      name: 'consent',
      type: 'checkbox',
      required: true,
    },
    {
      name: 'intakeStatus',
      type: 'select',
      required: true,
      defaultValue: 'completed',
      options: ['pending', 'completed', 'verified'],
      access: {
        create: () => false,
        update: isStaff,
      },
    },
    {
      name: 'bookingStatus',
      type: 'select',
      required: true,
      defaultValue: 'confirmed',
      options: ['confirmed', 'reminder-sent', 'in-session', 'completed', 'cancelled', 'no-show'],
      access: {
        create: () => false,
        update: isStaff,
      },
    },
    {
      name: 'reportStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: ['pending', 'ready', 'published'],
      access: {
        create: () => false,
        update: isStaff,
      },
    },
  ],
  versions: {
    maxPerDoc: 25,
  },
}
