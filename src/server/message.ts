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