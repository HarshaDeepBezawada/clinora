import 'server-only'

import config from '@payload-config'
import { cookies } from 'next/headers'
import { getPayload } from 'payload'

const COOKIE_NAME = 'patient-session'
const COLLECTION = 'patients' as const

export const patientAuth = {
  async currentUser() {
    const token = (await cookies()).get(COOKIE_NAME)?.value
    if (!token) return null

    const payload = await getPayload({ config })
    const authHeaders = new Headers({ Authorization: `JWT ${token}` })
    const { user } = await payload.auth({ headers: authHeaders })
    if (!user || user.collection !== COLLECTION) return null
    return user
  },

  async login(email: string, password: string) {
    const payload = await getPayload({ config })
    const result = await payload.login({
      collection: COLLECTION,
      data: { email, password },
      overrideAccess: false,
    })
    if (!result.token || !result.user) throw new Error('Unable to start a patient session.')

    const maxAge = result.exp
      ? Math.max(result.exp - Math.floor(Date.now() / 1000), 0)
      : 60 * 60 * 8
    ;(await cookies()).set(COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge,
    })
    return result.user
  },

  async signup(data: { name: string; phone: string; whatsapp?: string; email: string; password: string }) {
    const payload = await getPayload({ config })
    await payload.create({
      collection: COLLECTION,
      overrideAccess: false,
      data,
    })
    return this.login(data.email, data.password)
  },

  async logout() {
    ;(await cookies()).delete(COOKIE_NAME)
  },
}
