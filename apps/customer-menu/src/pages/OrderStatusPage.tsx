import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Order } from './types'
import { Clock, CheckCircle, ChefHat, Package } from 'lucide-react'

const statusMap: Record<string, string> = {
  PENDING: 'تم الاستلام',
  CONFIRMED: 'تم التأكيد',
  PREPARING: 'قيد التحضير',
  READY: 'جاهز',
  SERVED: 'تم التقديم',
  CANCELLED: 'ملغي',
}

const statusColor: Record<string, string> = {
  PENDING: 'bg-yellow-500',
  CONFIRMED: 'bg-blue-500',
  PREPARING: 'bg-primary',
  READY: 'bg-green-500',
  SERVED: 'bg-gray-500',
  CANCELLED: 'bg-red-500',
}

export default function OrderStatusPage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    const fetchOrder = () => {
      fetch(`http://localhost:3000/api/v1/orders/${orderId}`)
        .then((r) => r.json())
        .then(setOrder)
        .catch(() => {
          // Fallback: use local storage if API fails
          const saved = localStorage.getItem(`order_${orderId}`)
          if (saved) setOrder(JSON.parse(saved))
        })
    }
    fetchOrder()
    const interval = setInterval(fetchOrder, 5000)
    return () => clearInterval(interval)
  }, [orderId])

  if (!order) return <div className="p-8 text-center">جاري التحميل...</div>

  return (
    <div className="min-h-screen bg-[#FDF8F5] p-4">
      <div className="max-w-md mx-auto bg-white rounded-3xl p-6 shadow-sm mt-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">🍽️</div>
          <h1 className="text-2xl font-bold text-secondary">حالة طلبك</h1>
          <p className="text-gray-500 text-sm mt-1">رقم الطلب: #{order.id?.slice(0, 8)}</p>
        </div>

        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-bold ${statusColor[order.status] || 'bg-gray-500'}`}>
          {statusMap[order.status] || order.status}
        </div>

        <div className="mt-6 space-y-3">
          {order.items?.map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b">
              <div>
                <p className="font-bold">{item.dish?.name || item.dishId}</p>
                <p className="text-sm text-gray-500">x{item.quantity}</p>
              </div>
              <p className="font-bold">{Number(item.price).toFixed(2)} ريال</p>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t flex justify-between items-center text-lg font-bold">
          <span>الإجمالي:</span>
          <span className="text-primary">{Number(order.totalAmount).toFixed(2)} ريال</span>
        </div>

        {/* Status Timeline */}
        <div className="mt-6">
          <h3 className="font-bold text-sm mb-3">تتبع الطلب</h3>
          <div className="space-y-2">
            {['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED'].map((s, i) => {
              const isDone = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED'].indexOf(order.status) >= i
              const isCurrent = order.status === s
              return (
                <div key={s} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${isDone ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'} ${isCurrent ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                    {i + 1}
                  </div>
                  <span className={`text-sm ${isDone ? 'text-secondary font-bold' : 'text-gray-400'}`}>
                    {statusMap[s]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
