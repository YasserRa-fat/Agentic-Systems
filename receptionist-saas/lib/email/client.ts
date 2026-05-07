import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) {
  // Not throwing — email is non-critical at startup. Routes that need email
  // should check the client is configured before calling send().
  console.warn('RESEND_API_KEY is not set — emails will not be sent')
}

export const resend = new Resend(process.env.RESEND_API_KEY ?? '')

export const FROM_ADDRESS = 'ReceptionistAI <noreply@receptionistai.com>'
export const SUPPORT_ADDRESS = 'support@receptionistai.com'
