import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import {
  getLedgerData,
  importMpesaSms,
  updateCategory,
} from '@/server/message'

const CATEGORIES = ['Uncategorized', 'Transport', 'Utilities', 'Groceries', 'Chama']

export const Route = createFileRoute('/')({
  loader: () => getLedgerData(),
  component: LedgerPage,
})

function LedgerPage() {
  const router = useRouter()
  const { transaction, totalRecieved, totalSpent } = Route.useLoaderData()
  const [sms, setSms] = useState('')
  const [error, setError] = useState('')

  async function handleImport(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await importMpesaSms({ data: sms })
      setSms('')
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse SMS')
    }
  }

  async function handleCategoryChange(id: string, category: string) {
    await updateCategory({ data: { id, category } })
    await router.invalidate()
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">M-Pesa Personal Ledger</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 border rounded-lg bg-green-50">
          <p className="text-sm text-gray-600">Total Received</p>
          <p className="text-xl font-bold text-green-700">
            KES {totalRecieved.toLocaleString()}
          </p>
        </div>
        <div className="p-4 border rounded-lg bg-red-50">
          <p className="text-sm text-gray-600">Total Spent</p>
          <p className="text-xl font-bold text-red-700">
            KES {totalSpent.toLocaleString()}
          </p>
        </div>
      </div>

      <form onSubmit={handleImport} className="space-y-3">
        <textarea
          value={sms}
          onChange={(e) => setSms(e.target.value)}
          placeholder="Paste M-Pesa SMS (e.g. SL82K91M4P Confirmed. Ksh450.00 paid to NAIVAS SUPERMARKET. on 9/12/26)"
          className="w-full border rounded p-3 h-24 text-sm"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded font-medium"
        >
          Import M-Pesa SMS
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="font-semibold">Transactions ({transaction.length})</h2>
        {transaction.map((tx) => (
          <div
            key={tx.id}
            className="p-4 border rounded-lg flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold">{tx.person}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                  {tx.code}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">{tx.rawSms}</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <select
                value={tx.category}
                onChange={(e) => handleCategoryChange(tx.id, e.target.value)}
                className="border rounded px-2 py-1 text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <span
                className={`font-bold ${
                  tx.type === 'received' ? 'text-green-700' : 'text-red-600'
                }`}
              >
                {tx.type === 'received' ? '+' : '-'}KES {tx.amountKes}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
