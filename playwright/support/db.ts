import { Kysely, PostgresDialect, type Generated } from 'kysely'
import { Pool } from 'pg'

export interface RoversTable {
  id: Generated<string>
  code: string
  model: string
  seats: number
  range_km: number
  max_speed_kmh: number
  pressurized: boolean
  daily_rate: string
  description: string
  features: string[]
  image_url: string | null
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface OrdersTable {
  id: Generated<string>
  reservation_code: string
  rover_id: string
  customer_name: string
  customer_email: string
  customer_passport: string
  customer_birth_date: string
  days_count: number
  daily_rate: string
  total_amount: string
  status: 'confirmed' | 'cancelled'
  created_at: Generated<Date>
}

export interface Database {
  rovers: RoversTable
  orders: OrdersTable
}

export function getDatabaseUrl(): string {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('Defina DATABASE_URL no arquivo .env (veja .env.example).')
  }
  return connectionString
}

let dbInstance: Kysely<Database> | null = null

export function getDb(): Kysely<Database> {
  if (!dbInstance) {
    dbInstance = new Kysely<Database>({
      dialect: new PostgresDialect({
        pool: new Pool({
          connectionString: getDatabaseUrl(),
        }),
      }),
    })
  }
  return dbInstance
}

export async function getAllRoversOrdered() {
  return getDb()
    .selectFrom('rovers')
    .select(['id', 'code', 'model', 'daily_rate'])
    .orderBy('daily_rate', 'asc')
    .orderBy('code', 'asc')
    .execute()
}

export async function cancelConfirmedOrdersForRover(model: string): Promise<void> {
  const db = getDb()
  const rover = await db
    .selectFrom('rovers')
    .select('id')
    .where('model', '=', model)
    .executeTakeFirst()

  if (!rover) return

  await db
    .updateTable('orders')
    .set({ status: 'cancelled' })
    .where('rover_id', '=', rover.id)
    .where('status', '=', 'confirmed')
    .execute()
}

export async function createConfirmedOrderForRover(params: {
  model: string
  reservationCode: string
  customerName: string
  customerEmail: string
  customerPassport: string
  customerBirthDate: string
  daysCount?: 1 | 2 | 3
  status?: 'confirmed' | 'cancelled'
}): Promise<string> {
  const db = getDb()
  const rover = await db
    .selectFrom('rovers')
    .select(['id', 'daily_rate'])
    .where('model', '=', params.model)
    .executeTakeFirstOrThrow()

  const daysCount = params.daysCount ?? 1
  const dailyRate = Number(rover.daily_rate)
  const totalAmount = (dailyRate * daysCount).toFixed(2)
  const status = params.status ?? 'confirmed'

  if (status === 'confirmed') {
    await cancelConfirmedOrdersForRover(params.model)
  }

  const inserted = await db
    .insertInto('orders')
    .values({
      reservation_code: params.reservationCode,
      rover_id: rover.id,
      customer_name: params.customerName,
      customer_email: params.customerEmail.toLowerCase(),
      customer_passport: params.customerPassport.toUpperCase(),
      customer_birth_date: params.customerBirthDate,
      days_count: daysCount,
      daily_rate: dailyRate.toFixed(2),
      total_amount: totalAmount,
      status,
    })
    .returning('reservation_code')
    .executeTakeFirstOrThrow()

  return inserted.reservation_code
}

export async function deleteOrderByReservationCode(reservationCode: string): Promise<void> {
  await getDb()
    .deleteFrom('orders')
    .where('reservation_code', '=', reservationCode)
    .execute()
}

export async function deleteOrdersByPassport(passport: string): Promise<void> {
  await getDb()
    .deleteFrom('orders')
    .where('customer_passport', '=', passport.toUpperCase())
    .execute()
}
