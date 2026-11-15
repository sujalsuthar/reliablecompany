import { MongoClient, type Db } from 'mongodb'

const globalForMongo = globalThis as unknown as {
  mongoClient: MongoClient | null
  mongoClientPromise: Promise<MongoClient> | null
}

const PING_MS = 4_000
const MONGO_OPTS = {
  serverSelectionTimeoutMS: PING_MS,
  connectTimeoutMS: PING_MS,
  socketTimeoutMS: 15_000,
  maxPoolSize: 5,
  maxIdleTimeMS: 60_000,
}

export function isMongoEnabled(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim())
}

export function getMongoDbName(): string {
  return process.env.MONGODB_DB_NAME?.trim() || 'reliable_cms'
}

export function resetMongoClient(): void {
  const client = globalForMongo.mongoClient
  globalForMongo.mongoClient = null
  globalForMongo.mongoClientPromise = null
  if (client) {
    void client.close().catch(() => undefined)
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    promise
      .then((value) => {
        clearTimeout(timer)
        resolve(value)
      })
      .catch((error) => {
        clearTimeout(timer)
        reject(error)
      })
  })
}

async function connectMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) {
    throw new Error('MONGODB_URI is not configured')
  }

  if (!globalForMongo.mongoClientPromise) {
    const client = new MongoClient(uri, MONGO_OPTS)
    globalForMongo.mongoClientPromise = client.connect().then((connected) => {
      globalForMongo.mongoClient = connected
      return connected
    })
  }

  try {
    return await globalForMongo.mongoClientPromise
  } catch (error) {
    resetMongoClient()
    throw error
  }
}

/** Drop stale sockets after long idle periods on shared hosting. */
async function getLiveClient(): Promise<MongoClient> {
  if (globalForMongo.mongoClient) {
    try {
      const db = globalForMongo.mongoClient.db(getMongoDbName())
      await withTimeout(db.command({ ping: 1 }), PING_MS, 'MongoDB ping')
      return globalForMongo.mongoClient
    } catch {
      resetMongoClient()
    }
  }
  return connectMongoClient()
}

export async function getDb(): Promise<Db> {
  const client = await getLiveClient()
  return client.db(getMongoDbName())
}

export async function pingMongo(): Promise<{ ok: boolean; error?: string }> {
  if (!isMongoEnabled()) {
    return { ok: false, error: 'MONGODB_URI is not set on the server' }
  }

  try {
    await withTimeout(
      (async () => {
        const db = await getDb()
        await db.command({ ping: 1 })
      })(),
      PING_MS + 2_000,
      'MongoDB health ping',
    )
    return { ok: true }
  } catch (error) {
    resetMongoClient()
    const message = error instanceof Error ? error.message : 'MongoDB ping failed'
    return { ok: false, error: message }
  }
}