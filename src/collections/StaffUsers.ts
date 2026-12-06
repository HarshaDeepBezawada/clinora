import { APIError, type Access, type CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const StaffUsers: CollectionConfig = {
  slug: 'staff-users',
  labels: {
    singular: 'Staff account',
    plural: 'Staff accounts',
  },
  admin: {
    group: 'Operations',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'status', 'updatedAt'],
    description: 'Approve staff access requests and manage portal roles.',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  access: {
    create: () => true,
    read: ({ req }) => {
      if (req.user?.collection === 'admins') return true
      if (req.user?.collection === 'staff-users') return { id: { equals: req.user.id } }
      return false
    },
    update: ({ req }) => {
      if (req.user?.collection === 'admins') return true
      if (req.user?.collection === 'staff-users') return { id: { equals: req.user.id } }
      return false
    },
    delete: isPayloadAdmin,
    admin: ({ req }) => req.user?.collection === 'admins',
  },
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (user.status !== 'active') {
          throw new APIError('Your staff access request is awaiting approval.', 403)
        }
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'reception',
      saveToJWT: true,
      options: [
        { label: 'Front desk', value: 'reception' },
        { label: 'Clinician', value: 'clinician' },
        { label: 'Operations manager', value: 'manager' },
      ],
      access: {
        create: ({ req }) => req.user?.collection === 'admins',
        update: ({ req }) => req.user?.collection === 'admins',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      saveToJWT: true,
      options: [
        { label: 'Pending approval', value: 'pending' },
        { label: 'Active', value: 'active' },
        { label: 'Suspended', value: 'suspended' },
      ],
      access: {
        create: ({ req }) => req.user?.collection === 'admins',
        update: ({ req }) => req.user?.collection === 'admins',
      },
    },
    {
      name: 'phone',
      type: 'text',
    },
  ],
  versions: false,
}
