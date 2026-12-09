import { NextResponse } from 'next/server'

import { pingMongo } from '@/lib/cms/mongodb'
import { inspectCmsStore } from '@/lib/cms/storage'

/**
 * External cron (cPanel) — hit every 12–24h to keep Atlas awake and Mongo paths warm.
 * Set CRON_SECRET in env; call GET /api/cron/keepalive?secret=YOUR_SECRET
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (secret) {
    const url = new URL(request.url)
    const querySecret = url.searchParams.get('secret')
    const bearer = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
    if (querySecret !== secret && bearer !== secret) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
    }
  }

  const ping = await pingMongo()
  const inspected = await inspectCmsStore()

  return NextResponse.json({
    at: new Date().toISOString(),
    ping,
    cms: inspected.error
      ? { ok: false, error: inspected.error }
      : { ok: true, source: inspected.source, hasData: Boolean(inspected.store) },
  })
}