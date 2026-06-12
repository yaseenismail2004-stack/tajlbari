import { useState } from 'react'
import { useCartStore } from '../stores/cartStore'
import { useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, Send } from 'lucide-react'

export default function CartPage() {
  const { items, removeItem, updateQuantity, clear, restaurantId, tableId } = useCartStore()
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0)

  const handleSubmit = async () => {
    if (!restaurantId || !tableId) return
    setSubmitting(true)
    const res = await fetch('http://localhost:3000/api/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        restaurantId,
        tableId,
        notes,
        items: items.map((i) => ({ dishId: i.id, quantity: i.quantity, notes: i.notes })),
      }),
    })
    const order = await res.json()
    clear()
    navigate(`/order-status/${order.id}`)
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-bold text-secondary">السلة فارغة</h2>
        <p className="text-gray-500 mt-2">أضف بعض الأطباق اللذيذة!</p>
      </div>
    )
  }

  return (
    <div className="pb-24">
      <div className="bg-primary text-white p-4 rounded-b-3xl">
        <h1 className="text-xl font-bold">سلة الطلبات</h1>
      </div>

      <div className="p-4 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm flex gap-4">
            <div className="w-20 h-20 rounded-xl bg-gray-100 flex items-center justify-center text-2xl flex-shrink-0">
              {item.images?.[0] ? <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover rounded-xl" /> : '🍽️'}
            </div>
            <div className="flex-1">
              <h3 className="font-bold">{item.name}</h3>
              <p className="text-primary font-bold">{Number(item.price).toFixed(2)} ريال</p>
              {item.notes && <p className="text-xs text-gray-500">{item.notes}</p>}
              <div className="flex items-center gap-3 mt-2">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"><Minus size={14} /></button>
                <span className="font-bold">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"><Plus size={14} /></button>
                <button onClick={() => removeItem(item.id)} className="mr-auto text-red-500"><Trash2 size={18} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="ملاحظات عامة للطلب..."
          className="w-full p-3 border rounded-xl text-sm"
          rows={2}
        />
        <div className="mt-4 flex justify-between items-center text-lg font-bold">
          <span>الإجمالي:</span>
          <span className="text-primary">{total.toFixed(2)} ريال</span>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-primary text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Send size={20} />
          {submitting ? 'جاري الإرسال...' : 'إرسال الطلب'}
        </button>
      </div>
    </div>
  )
}
