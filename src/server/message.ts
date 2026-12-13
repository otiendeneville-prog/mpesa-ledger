import { createServerFn } from '@tanstack/react-start'
import { desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { transactions } from '@/db/schema'

function guessCategory(person: string): string {
  const upper = person.toUpperCase()
  if (upper.includes('KPLC') || upper.includes('ZUKU') || upper.includes('SAFARICOM')) return 'Utilities'
  if (upper.includes('METRO') || upper.includes('ZURI') || upper.includes('SHELL')) return 'Transport'
  if (upper.includes('NAIVAS') || upper.includes('QUICKMART') || upper.includes('CARREFOUR')) return 'Groceries'
  return 'Uncategorized'
}

export const getLedgerData = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await db.select().from(transactions).orderBy(desc(transactions.id))

  const totalSpent = rows
    .filter((t) => t.type === 'sent')
    .reduce((sum, t) => sum + t.amountKes, 0)

  const totalReceived = rows
    .filter((t) => t.type === 'received')
    .reduce((sum, t) => sum + t.amountKes, 0)

  return {
    transactions: rows,
    totalReceived,
    totalSpent,
    netBalance: totalReceived - totalSpent,
  }
})

export const importMpesaSms = createServerFn({ method: 'POST' })
  .validator((sms: string) => {
    const clean = sms.trim()
    if (clean.length < 15) throw new Error('Please paste a complete M-Pesa SMS message.')
    return clean
  })
  .handler(async ({ data: sms }) => {
    const code = sms.match(/^([A-Z0-9]{10})/i)?.[1]?.toUpperCase() ?? `TX${Date.now()}`
    const amountMatch = sms.match(/Ksh([\d,]+(?:\.\d{2})?)/i)
    if (!amountMatch) throw new Error('Could not find a valid Ksh amount in that SMS.')

    const amountKes = Math.round(Number(amountMatch[1].replace(/,/g, '')))
    const isReceived = /received/i.test(sms)
    const personMatch = sms.match(/(?:sent to|paid to|from)\s+([A-Z0-9\s]+?)(?:\s+on|\.)/i)
    const person = personMatch ? personMatch[1].trim() : 'Merchant / Person'

    const [inserted] = await db
      .insert(transactions)
      .values({
        code,
        type: isReceived ? 'received' : 'sent',
        amountKes,
        person,
        category: guessCategory(person),
        rawSms: sms,
      })
      .onConflictDoNothing({ target: transactions.code })
      .returning()

    if (!inserted) {
      throw new Error(`Receipt ${code} is already saved in your ledger.`)
    }

    return inserted
  })

export const updateCategory = createServerFn({ method: 'POST' })
  .validator((input: { id: number; category: string }) => input)
  .handler(async ({ data }) => {
    await db
      .update(transactions)
      .set({ category: data.category })
      .where(eq(transactions.id, data.id))
    return { ok: true }
  })

export const deleteTransaction = createServerFn({ method: 'POST' })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    await db.delete(transactions).where(eq(transactions.id, id))
    return { ok: true }
  })
