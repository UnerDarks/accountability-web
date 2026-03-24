export type MonthlyTotal = {
  month: string
  total: number
  approved: number
  count: number
}

export type RecentAccountability = {
  id: string
  code: string
  title: string
  status: string
  type: string | null
  totalAmount: number | null
  updatedAt: string
}

export type DashboardData = {
  username: string
  // Counts
  totalAccountabilities: number
  draftCount: number
  submittedCount: number
  underReviewCount: number
  approvedCount: number
  rejectedCount: number
  adjustmentCount: number
  // Amounts
  totalAmount: number
  approvedAmount: number
  pendingAmount: number
  // Chart
  monthlyTotals: MonthlyTotal[]
  // Recent
  recentAccountabilities: RecentAccountability[]
}
