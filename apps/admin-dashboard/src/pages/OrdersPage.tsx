import { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { Clock, CheckCircle, ChefHat, Package } from 'lucide-react'

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  PENDING: { label: 'جديد', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  CONFIRMED: { label: 'مؤكد', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  PREPARING: { label: 'قيد التحضير', color: 'bg-orange-100 text-orange-700', icon: ChefHat },
  READY: { label: 'جاهز', color: 'bg-green-100 text-green-700', icon: Package },
  SERVED: { label: 'تم التقديم', color: 'bg-gray-100 text-gray-700', icon: CheckCircle },
}

export default function OrdersPage() {
  const user = useAuthStore((s) => s.user)
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/orders/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setOrders)
    const interval = setInterval(() => {
      fetch(`http://localhost:3000/api/v1/orders/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setOrders)
    }, 10000)
    return () => clearInterval(interval)
  }, [user])

  const updateStatus = async (id: string, status: string) => {
    await fetch(`http://localhost:3000/api/v1/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary mb-6">الطلبات</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const status = statusConfig[order.status] || statusConfig.PENDING
          const Icon = status.icon
          return (
            <div key={order.id} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold ${status.color}`}>
                    <Icon size={14} /> {status.label}
                  </span>
                  <span className="text-gray-500 text-sm">طاولة #{order.table?.tableNumber || '?'}</span>
                </div>
                <span className="font-bold text-primary">{Number(order.totalAmount).toFixed(2)} ريال</span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items?.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.dish?.name}</span>
                    <span className="text-gray-500">{Number(item.price).toFixed(2)} ريال</span>
                  </div>
                ))}
              </div>

              {order.status !== 'SERVED' && order.status !== 'CANCELLED' && (
                <div className="flex gap-2">
                  {order.status === 'PENDING' && (
                    <button onClick={() => updateStatus(order.id, 'CONFIRMED')} className="flex-1 bg-blue-500 text-white py-2 rounded-xl text-sm font-bold">تأكيد</button>
                  )}
                  {order.status === 'CONFIRMED' && (
                    <button onClick={() => updateStatus(order.id, 'PREPARING')} className="flex-1 bg-orange-500 text-white py-2 rounded-xl text-sm font-bold">بدء التحضير</button>
                  )}
                  {order.status === 'PREPARING' && (
                    <button onClick={() => updateStatus(order.id, 'READY')} className="flex-1 bg-green-500 text-white py-2 rounded-xl text-sm font-bold">جاهز</button>
                  )}
                  {order.status === 'READY' && (
                    <button onClick={() => updateStatus(order.id, 'SERVED')} className="flex-1 bg-gray-500 text-white py-2 rounded-xl text-sm font-bold">تم التقديم</button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
