import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const transactions = sqliteTable('transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(),
  type: text('type', { enum: ['sent', 'received'] }).notNull(),
  amountKes: integer('amount_kes').notNull(),
  person: text('person').notNull(),
  category: text('category').notNull().default('Uncategorized'),
  rawSms: text('raw_sms').notNull(),
})
