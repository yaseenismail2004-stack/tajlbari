import { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { Plus, Trash2, Edit, Box } from 'lucide-react'

export default function DishesPage() {
  const user = useAuthStore((s) => s.user)
  const [dishes, setDishes] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)

  const [form, setForm] = useState({ name: '', description: '', price: '', size: '', calories: '', categoryId: '', arEnabled: false })

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/dishes/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setDishes)
    fetch(`http://localhost:3000/api/v1/categories/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setCategories)
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editing ? `http://localhost:3000/api/v1/dishes/${editing.id}` : 'http://localhost:3000/api/v1/dishes'
    const method = editing ? 'PUT' : 'POST'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        price: parseFloat(form.price),
        calories: form.calories ? parseInt(form.calories) : undefined,
        restaurantId: user?.restaurantId,
      }),
    })
    setShowForm(false)
    setEditing(null)
    setForm({ name: '', description: '', price: '', size: '', calories: '', categoryId: '', arEnabled: false })
    fetch(`http://localhost:3000/api/v1/dishes/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setDishes)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد؟')) return
    await fetch(`http://localhost:3000/api/v1/dishes/${id}`, { method: 'DELETE' })
    setDishes(dishes.filter((d) => d.id !== id))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-secondary">الأطباق</h1>
        <button onClick={() => setShowForm(true)} className="bg-primary text-white px-4 py-2 rounded-xl flex items-center gap-2">
          <Plus size={18} /> إضافة طبق
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm mb-6 space-y-4">
          <h3 className="font-bold text-lg">{editing ? 'تعديل طبق' : 'طبق جديد'}</h3>
          <div className="grid grid-cols-2 gap-4">
            <input placeholder="الاسم" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="p-3 border rounded-xl" required />
            <input placeholder="السعر" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="p-3 border rounded-xl" required />
            <input placeholder="الحجم" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className="p-3 border rounded-xl" />
            <input placeholder="السعرات" type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} className="p-3 border rounded-xl" />
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="p-3 border rounded-xl" required>
              <option value="">اختر الفئة</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.arEnabled} onChange={(e) => setForm({ ...form, arEnabled: e.target.checked })} />
              <span>تفعيل AR</span>
            </label>
          </div>
          <textarea placeholder="الوصف" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full p-3 border rounded-xl" rows={3} />
          <div className="flex gap-3">
            <button type="submit" className="bg-primary text-white px-6 py-2 rounded-xl">حفظ</button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null) }} className="bg-gray-200 px-6 py-2 rounded-xl">إلغاء</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dishes.map((dish) => (
          <div key={dish.id} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="aspect-video bg-gray-100 rounded-xl mb-3 flex items-center justify-center text-4xl">
              {dish.images?.[0] ? <img src={dish.images[0]} alt={dish.name} className="w-full h-full object-cover rounded-xl" /> : '🍽️'}
            </div>
            <h3 className="font-bold">{dish.name}</h3>
            <p className="text-primary font-bold">{Number(dish.price).toFixed(2)} ريال</p>
            {dish.arEnabled && <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full mt-2"><Box size={12} /> AR</span>}
            <div className="flex gap-2 mt-3">
              <button onClick={() => { setEditing(dish); setForm(dish); setShowForm(true) }} className="flex-1 bg-gray-100 p-2 rounded-xl flex items-center justify-center"><Edit size={16} /></button>
              <button onClick={() => handleDelete(dish.id)} className="flex-1 bg-red-100 text-red-600 p-2 rounded-xl flex items-center justify-center"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
