import type { Access, CollectionConfig } from 'payload'

const ownPatientRecord: Access = ({ req }) => {
  if (req.user?.collection === 'admins' || req.user?.collection === 'staff-users') return true
  if (req.user?.collection === 'patients') return { id: { equals: req.user.id } }
  return false
}

export const Patients: CollectionConfig = {
  slug: 'patients',
  labels: {
    singular: 'Patient',
    plural: 'Patients',
  },
  admin: {
    group: 'Clinical operations',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'phone', 'updatedAt'],
  },
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  access: {
    admin: ({ req }) => req.user?.collection === 'admins',
    create: () => true,
    read: ownPatientRecord,
    update: ownPatientRecord,
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'whatsapp',
      type: 'text',
    },
  ],
  versions: false,
}
