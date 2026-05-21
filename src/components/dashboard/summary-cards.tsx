import { TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import type { MonthlySummary } from '@/lib/types'

interface SummaryCardsProps {
  summary: MonthlySummary
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const { totalIncome, totalExpenses, balance } = summary

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[var(--fg-muted)]">Receitas</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalIncome)}</p>
          <p className="text-xs text-[var(--fg-subtle)] mt-1">Total do mês</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[var(--fg-muted)]">Despesas</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
              <TrendingDown className="h-4 w-4 text-red-500 dark:text-red-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-500 dark:text-red-400">{formatCurrency(totalExpenses)}</p>
          <p className="text-xs text-[var(--fg-subtle)] mt-1">Total do mês</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[var(--fg-muted)]">Saldo</p>
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${balance >= 0 ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-orange-100 dark:bg-orange-900/30'}`}>
              <Wallet className={`h-4 w-4 ${balance >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-500 dark:text-orange-400'}`} />
            </div>
          </div>
          <p className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-500 dark:text-orange-400'}`}>
            {formatCurrency(balance)}
          </p>
          <p className="text-xs text-[var(--fg-subtle)] mt-1">{balance >= 0 ? 'Superávit' : 'Déficit'}</p>
        </CardContent>
      </Card>
    </div>
  )
}
