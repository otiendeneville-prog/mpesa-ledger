import { createServerFn } from "@tanstack/react-start";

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