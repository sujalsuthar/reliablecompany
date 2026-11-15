'use client'

import { useEffect, useState } from 'react'

type StorageStatus = {
  dbConnected?: boolean
  dbError?: string
  mongodb?: boolean
}

const STATUS_TIMEOUT_MS = 12_000

export default function AdminSystemStatus() {
  const [status, setStatus] = useState<StorageStatus | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), STATUS_TIMEOUT_MS)

    fetch('/api/cms/storage-status', {
      credentials: 'include',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (res) => {
        if (res.status === 401) {
          return {
            mongodb: true,
            dbConnected: false,
            dbError: 'Session expired — log out and sign in again',
          } satisfies StorageStatus
        }
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { message?: string }
          return {
            mongodb: true,
            dbConnected: false,
            dbError: body.message ?? `Server error (HTTP ${res.status})`,
          } satisfies StorageStatus
        }
        return (await res.json()) as StorageStatus
      })
      .then((data) => setStatus(data))
      .catch((error) => {
        const timedOut = error instanceof Error && error.name === 'AbortError'
        setStatus({
          mongodb: true,
          dbConnected: false,
          dbError: timedOut
            ? 'Database check timed out — try Restart in cPanel or check MongoDB Atlas'
            : 'Could not check database status',
        })
      })
      .finally(() => window.clearTimeout(timer))

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [])

  if (!status) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gray-400" />
        Checking…
      </span>
    )
  }

  const online = Boolean(status.mongodb && status.dbConnected)

  return (
    <span
      className={`inline-flex max-w-[260px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
        online ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
      }`}
      title={online ? 'MongoDB connected' : status.dbError ?? 'Database offline'}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${online ? 'bg-emerald-500' : 'bg-red-500'}`}
      />
      {online ? 'Database online' : 'Database offline'}
    </span>
  )
}