import { createServerFn, useServerFn } from "@tanstack/react-start";

export interface MpesaTx{
  id:string
  code:string
  type:'sent'| 'received'
  amountKes:number
  person:string
  category:string
  rawSms:string
}

let TRANSACTIONS:MpesaTx[]=[
      {
    id: '1',
    code: 'TK74H92P1A',
    type: 'sent',
    amountKes: 100,
    person: 'SUPER METRO',
    category: 'Transport',
    rawSms: 'TK74H92P1A Confirmed. Ksh100.00 sent to SUPER METRO on 8/12/26',
  },
   
]
// fetch transaction on the server above
export const getLedgerData = createServerFn({method:'GET'}).handler(()=>{
  const totalSpent = TRANSACTIONS
  .filter((t) =>t.type ==='sent')
  .reduce((sum,t) => sum + t.amountKes,0)

  const totalRecieved = TRANSACTIONS
  .filter((t)=>t.type === 'received')
  .reduce((sum,t)=>sum + t.amountKes,0)

  return{transaction:TRANSACTIONS,totalRecieved,totalSpent}
})



export const importMpesaSms = createServerFn({method:'POST'})
 .validator((sms:string)=>{
  const clean = sms.trim()
  if(clean.length < 15 ) throw new Error("Paste a valid mpesa message")
  return clean
  })

  .handler(async({data:sms}) =>{
    const code = sms.match(/^([A-Z0-9]{10})/i)?.[1]?.toUpperCase() ?? 'UNKNOWN'
    const amountMatch = sms.match(/Ksh([\d,]+)/i)
    const amountKes = amountMatch ? Number (amountMatch[1].replace(/,/g,'')):0


    const isReceived = /received/i.test(sms)
    const personMatch = sms.match(/(?:sent to|paid to|from)\s+([A-Z0-9\s]+?)(?:\s+on|\.)/i)
    const person = personMatch ? personMatch[1].trim() : 'Merchant / Person'


     const newTx: MpesaTx = {
      id: crypto.randomUUID(),
      code,
      type: isReceived ? 'received' : 'sent',
      amountKes,
      person,
      category: 'Uncategorized',
      rawSms: sms,
    }

    TRANSACTIONS = [newTx, ...TRANSACTIONS]
    return newTx
  })

  export const updateCategory = createServerFn({ method: 'POST' })
  .validator((input: { id: string; category: string }) => input)
  .handler(async ({ data }) => {
    TRANSACTIONS = TRANSACTIONS.map((tx) =>
      tx.id === data.id ? { ...tx, category: data.category } : tx
    )
    return { ok: true }
  })