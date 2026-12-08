import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const [sms, setSms] = useState('')
  const [items, setItems] = useState<string[]>([
    'TK74H92P1A Confirmed. Ksh100.00 sent to SUPER METRO',
  ])

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!sms.trim()) return
    setItems([sms, ...items])
    setSms('')
  }

  return (
    <div className="max-w-xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">My M-Pesa Ledger</h1>

      <form onSubmit={handleAdd} className="space-y-3">
        <textarea
          value={sms}
          onChange={(e) => setSms(e.target.value)}
          placeholder="Paste an M-Pesa message here..."
          className="w-full border rounded p-3 h-24"
        />
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded font-medium"
        >
          Add Message
        </button>
      </form>

      <div className="space-y-2">
        <h2 className="font-semibold">Saved Messages:</h2>
        {items.map((item, i) => (
          <div key={i} className="p-3 border rounded bg-gray-50 text-sm">
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}
