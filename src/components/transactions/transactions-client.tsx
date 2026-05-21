'use client'

import { useState, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TransactionForm } from './transaction-form'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatCurrency, formatDate, getMonthOptions } from '@/lib/utils'
import { getCategoryLabel, ALL_CATEGORIES, type Transaction } from '@/lib/types'
import { Plus, Pencil, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react'

interface TransactionsClientProps {
  initialTransactions: Transaction[]
  userId: string
  initialMonth: string
}

export function TransactionsClient({ initialTransactions, userId, initialMonth }: TransactionsClientProps) {
  const [transactions, setTransactions] = useState(initialTransactions)
  const [month, setMonth] = useState(initialMonth)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editTx, setEditTx] = useState<Transaction | null>(null)

  const monthOptions = getMonthOptions()

  async function loadTransactions(selectedMonth: string) {
    const [year, m] = selectedMonth.split('-')
    const start = `${year}-${m}-01`
    const lastDay = new Date(Number(year), Number(m), 0).getDate()
    const end = `${year}-${m}-${String(lastDay).padStart(2, '0')}`

    const supabase = createClient()
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .gte('date', start)
      .lte('date', end)
      .order('date', { ascending: false })
    setTransactions(data ?? [])
  }

  async function handleMonthChange(value: string) {
    setMonth(value)
    await loadTransactions(value)
  }

  async function handleDelete(id: string) {
    if (!confirm('Deseja excluir esta transação?')) return
    const supabase = createClient()
    await supabase.from('transactions').delete().eq('id', id)
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  function handleSuccess() {
    loadTransactions(month)
  }

  const filtered = transactions.filter((t) => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Transações</h1>
          <p className="text-[var(--fg-muted)] text-sm mt-1">{filtered.length} registro{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => { setEditTx(null); setFormOpen(true) }} className="shrink-0">
          <Plus className="h-4 w-4" />
          Nova Transação
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Select value={month} onValueChange={handleMonthChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {monthOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="income">Receitas</SelectItem>
            <SelectItem value="expense">Despesas</SelectItem>
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as categorias</SelectItem>
            {ALL_CATEGORIES.map((c) => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-[var(--fg-muted)]">
            <p className="text-sm">Nenhuma transação encontrada</p>
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => { setEditTx(null); setFormOpen(true) }}>
              Adicionar primeira transação
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-hover)]">
                  <th className="text-left px-4 py-3 font-medium text-[var(--fg-muted)]">Data</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--fg-muted)]">Descrição</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--fg-muted)] hidden sm:table-cell">Categoria</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--fg-muted)] hidden sm:table-cell">Tipo</th>
                  <th className="text-right px-4 py-3 font-medium text-[var(--fg-muted)]">Valor</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="px-4 py-3 text-[var(--fg-muted)] whitespace-nowrap">{formatDate(t.date)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${t.type === 'income' ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                          {t.type === 'income'
                            ? <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            : <ArrowDownRight className="h-3.5 w-3.5 text-red-500 dark:text-red-400" />
                          }
                        </div>
                        <span className="font-medium text-[var(--fg)] truncate max-w-[160px]">
                          {t.description || getCategoryLabel(t.category)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--fg-muted)] hidden sm:table-cell">{getCategoryLabel(t.category)}</td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <Badge variant={t.type === 'income' ? 'income' : 'expense'}>
                        {t.type === 'income' ? 'Receita' : 'Despesa'}
                      </Badge>
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => { setEditTx(t); setFormOpen(true) }}
                          className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] text-[var(--fg-subtle)] hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] text-[var(--fg-subtle)] hover:text-red-500 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditTx(null) }}
        onSuccess={handleSuccess}
        editTransaction={editTx}
        userId={userId}
      />
    </div>
  )
}
