export type TransactionType = 'income' | 'expense'

export type Category =
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'other_income'
  | 'food'
  | 'housing'
  | 'transport'
  | 'health'
  | 'education'
  | 'entertainment'
  | 'clothing'
  | 'other_expense'

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  amount: number
  date: string
  category: Category
  description: string
  created_at: string
}

export interface TransactionInsert {
  type: TransactionType
  amount: number
  date: string
  category: Category
  description: string
}

export interface MonthlySummary {
  totalIncome: number
  totalExpenses: number
  balance: number
}

export interface CategoryTotal {
  category: Category
  total: number
}

export const INCOME_CATEGORIES: { value: Category; label: string }[] = [
  { value: 'salary', label: 'Salário' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'investment', label: 'Investimento' },
  { value: 'other_income', label: 'Outras Receitas' },
]

export const EXPENSE_CATEGORIES: { value: Category; label: string }[] = [
  { value: 'food', label: 'Alimentação' },
  { value: 'housing', label: 'Moradia' },
  { value: 'transport', label: 'Transporte' },
  { value: 'health', label: 'Saúde' },
  { value: 'education', label: 'Educação' },
  { value: 'entertainment', label: 'Lazer' },
  { value: 'clothing', label: 'Vestuário' },
  { value: 'other_expense', label: 'Outras Despesas' },
]

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]

export function getCategoryLabel(category: Category): string {
  return ALL_CATEGORIES.find((c) => c.value === category)?.label ?? category
}

export const CATEGORY_COLORS: Record<Category, string> = {
  salary: '#22c55e',
  freelance: '#16a34a',
  investment: '#15803d',
  other_income: '#86efac',
  food: '#ef4444',
  housing: '#f97316',
  transport: '#eab308',
  health: '#ec4899',
  education: '#8b5cf6',
  entertainment: '#06b6d4',
  clothing: '#f59e0b',
  other_expense: '#94a3b8',
}
