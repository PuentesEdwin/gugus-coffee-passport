import type { VercelRequest, VercelResponse } from '@vercel/node'
import { cloudConfigured, db, USERS } from './_lib.js'

// Called once a day by the Vercel cron in vercel.json. Supabase's free plan pauses a project
// after a week without database activity, which takes the passport (and the finance app) offline.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).end()
  if (!cloudConfigured()) return res.status(503).json({ ok: false })
  const { error } = await db().from(USERS).select('id').limit(1)
  res.setHeader('Cache-Control', 'no-store')
  res.status(error ? 500 : 200).json({ ok: !error })
}
