import { createClient } from '@/lib/supabase/server'
import { TransactionsClient } from '@/components/transactions/transactions-client'
import { getCurrentMonthRange } from '@/lib/utils'
import type { Transaction } from '@/lib/types'

export default async function TransactionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { start, end } = getCurrentMonthRange()

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user!.id)
    .gte('date', start)
    .lte('date', end)
    .order('date', { ascending: false })

  const now = new Date()
  const initialMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  return (
    <TransactionsClient
      initialTransactions={(transactions ?? []) as Transaction[]}
      userId={user!.id}
      initialMonth={initialMonth}
    />
  )
}
