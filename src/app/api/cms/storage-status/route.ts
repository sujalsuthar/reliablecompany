import { NextResponse } from 'next/server'

import { requireAdminSession } from '@/lib/cms/api-auth'
import { isFileStorageReady } from '@/lib/cms/file-storage'
import { isMongoEnabled, inspectCmsStore } from '@/lib/cms/storage'

export const dynamic = 'force-dynamic'

/**
 * Fast admin DB check — same read path as /api/health (no double Mongo ping).
 */
export async function GET() {
  const authError = await requireAdminSession()
  if (authError) return authError

  const mongo = isMongoEnabled()

  let dbConnected = false
  let dbError: string | undefined

  if (!mongo) {
    dbError = 'MONGODB_URI not configured'
  } else {
    const inspected = await inspectCmsStore()
    dbConnected = Boolean(inspected.store && !inspected.error)
    dbError = inspected.error
  }

  return NextResponse.json(
    {
      mongodb: mongo,
      dbConnected,
      dbError,
      uploadsReady: isFileStorageReady(),
      persistence: mongo
        ? 'MongoDB — CMS data and uploads persist across redeployments'
        : process.env.VERCEL
          ? 'Not configured — set MONGODB_URI'
          : 'Local disk (data/cms-store.json + public/uploads/)',
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}