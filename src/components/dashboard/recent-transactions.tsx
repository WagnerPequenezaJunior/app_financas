import Link from 'next/link'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { getCategoryLabel, type Transaction } from '@/lib/types'
import { Button } from '@/components/ui/button'

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Últimas Transações</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/transactions">Ver todas</Link>
        </Button>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-[var(--fg-muted)] text-sm">
            Nenhuma transação registrada
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)] last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${t.type === 'income' ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                    {t.type === 'income'
                      ? <ArrowUpRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      : <ArrowDownRight className="h-4 w-4 text-red-500 dark:text-red-400" />
                    }
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--fg)] truncate max-w-[160px]">
                      {t.description || getCategoryLabel(t.category)}
                    </p>
                    <p className="text-xs text-[var(--fg-subtle)]">{getCategoryLabel(t.category)} · {formatDate(t.date)}</p>
                  </div>
                </div>
                <span className={`text-sm font-semibold shrink-0 ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
