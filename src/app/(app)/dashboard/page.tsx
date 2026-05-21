import { createClient } from '@/lib/supabase/server'
import { SummaryCards } from '@/components/dashboard/summary-cards'
import { CategoryChart } from '@/components/dashboard/category-chart'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import { getCurrentMonthRange, getMonthOptions } from '@/lib/utils'
import type { Transaction, CategoryTotal, MonthlySummary } from '@/lib/types'

export default async function DashboardPage() {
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

  const txns: Transaction[] = transactions ?? []

  const totalIncome = txns
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const totalExpenses = txns
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const summary: MonthlySummary = {
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
  }

  const expensesByCategory: CategoryTotal[] = Object.values(
    txns
      .filter((t) => t.type === 'expense')
      .reduce<Record<string, CategoryTotal>>((acc, t) => {
        if (!acc[t.category]) acc[t.category] = { category: t.category as any, total: 0 }
        acc[t.category].total += Number(t.amount)
        return acc
      }, {})
  ).sort((a, b) => b.total - a.total)

  const monthLabel = getMonthOptions()[0].label

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">{monthLabel}</p>
      </div>

      <SummaryCards summary={summary} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart data={expensesByCategory} />
        <RecentTransactions transactions={txns.slice(0, 6)} />
      </div>
    </div>
  )
}
