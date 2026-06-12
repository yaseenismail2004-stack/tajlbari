import { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { TrendingUp, Users, ShoppingBag, DollarSign } from 'lucide-react'

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const [stats, setStats] = useState({ orders: 0, revenue: 0, dishes: 0, tables: 0 })

  useEffect(() => {
    // Fetch stats from API
    fetch('http://localhost:3000/api/v1/orders/restaurant/' + user?.restaurantId)
      .then((r) => r.json())
      .then((orders) => {
        const revenue = orders.reduce((sum: number, o: any) => sum + Number(o.totalAmount), 0)
        setStats({ orders: orders.length, revenue, dishes: 0, tables: 0 })
      })
  }, [user])

  const cards = [
    { label: 'الطلبات اليوم', value: stats.orders, icon: ShoppingBag, color: 'bg-blue-500' },
    { label: 'الإيرادات', value: `${stats.revenue.toFixed(2)} ريال`, icon: DollarSign, color: 'bg-green-500' },
    { label: 'الأطباق', value: stats.dishes, icon: TrendingUp, color: 'bg-purple-500' },
    { label: 'الطاولات', value: stats.tables, icon: Users, color: 'bg-orange-500' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary mb-2">أهلاً، {user?.name || user?.email} 👋</h1>
      <p className="text-gray-500 mb-6">إليك ملخص نشاط مطعمك اليوم</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className={`w-10 h-10 rounded-xl ${card.color} text-white flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-gray-500 text-sm">{card.label}</p>
              <p className="text-xl font-bold text-secondary mt-1">{card.value}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
