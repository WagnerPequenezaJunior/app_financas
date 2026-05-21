'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, type Transaction, type TransactionInsert, type TransactionType, type Category } from '@/lib/types'

interface TransactionFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  editTransaction?: Transaction | null
  userId: string
}

const today = new Date().toISOString().split('T')[0]

export function TransactionForm({ open, onClose, onSuccess, editTransaction, userId }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today)
  const [category, setCategory] = useState<Category | ''>('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type)
      setAmount(String(editTransaction.amount))
      setDate(editTransaction.date)
      setCategory(editTransaction.category)
      setDescription(editTransaction.description)
    } else {
      setType('expense')
      setAmount('')
      setDate(today)
      setCategory('')
      setDescription('')
    }
    setError('')
  }, [editTransaction, open])

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!category) {
      setError('Selecione uma categoria.')
      return
    }
    const amountNum = parseFloat(amount.replace(',', '.'))
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Informe um valor válido.')
      return
    }

    setLoading(true)
    const supabase = createClient()

    const payload: TransactionInsert = {
      type,
      amount: amountNum,
      date,
      category: category as Category,
      description,
    }

    let err
    if (editTransaction) {
      const { error } = await supabase
        .from('transactions')
        .update(payload)
        .eq('id', editTransaction.id)
      err = error
    } else {
      const { error } = await supabase
        .from('transactions')
        .insert({ ...payload, user_id: userId })
      err = error
    }

    setLoading(false)
    if (err) {
      setError('Erro ao salvar transação.')
      return
    }
    onSuccess()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editTransaction ? 'Editar Transação' : 'Nova Transação'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-6 pb-2 space-y-4">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-lg">
            <button
              type="button"
              onClick={() => { setType('expense'); setCategory('') }}
              className={`py-2 rounded-md text-sm font-medium transition-colors ${type === 'expense' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => { setType('income'); setCategory('') }}
              className={`py-2 rounded-md text-sm font-medium transition-colors ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Receita
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Valor (R$)</Label>
            <Input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Data</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              placeholder="Opcional"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>
          )}
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button
            variant={type === 'income' ? 'success' : 'default'}
            onClick={handleSubmit as any}
            disabled={loading}
          >
            {loading ? 'Salvando...' : editTransaction ? 'Salvar' : 'Adicionar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
