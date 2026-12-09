import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import {
  deleteTransaction,
  getLedgerData,
  importMpesaSms,
  updateCategory,
} from '@/server/message'

const CATEGORIES = ['Uncategorized', 'Transport', 'Utilities', 'Groceries', 'Chama']

const SAMPLE_MESSAGES = [
  'TK74H92P1A Confirmed. Ksh100.00 sent to SUPER METRO on 9/12/26 at 8:15 AM.',
  'SL82K91M4P Confirmed. Ksh1,450.00 paid to NAIVAS SUPERMARKET. on 9/12/26 at 1:10 PM.',
  'AB19X82Q9L Confirmed. You have received Ksh5,000.00 from JANE WANJIKU on 9/12/26 at 9:00 AM.',
]

export const Route = createFileRoute('/')({
  loader: () => getLedgerData(),
  component: LedgerDashboard,
})

function LedgerDashboard() {
  const router = useRouter()
  const data = Route.useLoaderData()
  const transactions = data?.transactions ?? []
  const totalReceived = data?.totalReceived ?? 0
  const totalSpent = data?.totalSpent ?? 0
  const netBalance = data?.netBalance ?? 0

  const [sms, setSms] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const filteredTransactions =
    filter === 'All'
      ? transactions
      : transactions.filter((tx) => tx.category === filter)

  async function handleImport(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await importMpesaSms({ data: sms })
      setSms('')
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not import SMS')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCategoryChange(id: number, category: string) {
    await updateCategory({ data: { id, category } })
    await router.invalidate()
  }

  async function handleDelete(id: number) {
    await deleteTransaction({ data: id })
    await router.invalidate()
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8 text-white">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">M-Pesa Personal Ledger</h1>
        <p className="text-sm text-slate-400">
          Paste confirmation messages to track spending, income, and categories.
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Total Received</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            KES {totalReceived.toLocaleString()}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Total Spent</p>
          <p className="text-2xl font-bold text-rose-400 mt-1">
            KES {totalSpent.toLocaleString()}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs uppercase tracking-wider text-slate-400">Net Cashflow</p>
          <p className={`text-2xl font-bold mt-1 ${netBalance >= 0 ? 'text-white' : 'text-rose-400'}`}>
            KES {netBalance.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Paste SMS Form */}
      <form
        onSubmit={handleImport}
        className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-medium text-slate-200">
            Import M-Pesa Confirmation SMS
          </label>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_MESSAGES.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSms(sample)}
                className="text-xs px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-slate-300"
              >
                Sample #{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={sms}
          onChange={(e) => setSms(e.target.value)}
          placeholder="Paste M-Pesa SMS here..."
          className="w-full rounded-lg bg-[#050821] border border-white/15 p-3 h-24 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
        />

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold px-5 py-2.5 rounded-lg text-sm transition"
        >
          {submitting ? 'Saving...' : 'Import Transaction'}
        </button>
      </form>

      {/* Filter Pills + Ledger List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">
            Transactions ({filteredTransactions.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`text-xs px-3 py-1.5 rounded-full border transition ${
                  filter === cat
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-semibold'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-white/5 border border-white/10 text-slate-400 text-sm">
            No transactions yet. Click <strong>Sample #1</strong> above and hit{' '}
            <strong>Import Transaction</strong> to test!
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{tx.person}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
                      {tx.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">{tx.rawSms}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <select
                    value={tx.category}
                    onChange={(e) => handleCategoryChange(tx.id, e.target.value)}
                    className="rounded-lg bg-[#050821] border border-white/15 px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <span
                    className={`font-bold text-sm min-w-[95px] text-right ${
                      tx.type === 'received' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.type === 'received' ? '+' : '-'}KES {tx.amountKes.toLocaleString()}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDelete(tx.id)}
                    title="Delete transaction"
                    className="text-xs text-slate-500 hover:text-rose-400 px-2 py-1"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
