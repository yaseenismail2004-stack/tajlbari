import { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { Plus, Trash2, GripVertical } from 'lucide-react'

export default function CategoriesPage() {
  const user = useAuthStore((s) => s.user)
  const [categories, setCategories] = useState<any[]>([])
  const [name, setName] = useState('')

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/categories/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setCategories)
  }, [user])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch('http://localhost:3000/api/v1/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, restaurantId: user?.restaurantId, sortOrder: categories.length }),
    })
    setName('')
    fetch(`http://localhost:3000/api/v1/categories/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setCategories)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد؟ سيتم حذف جميع الأطباق في هذه الفئة!')) return
    await fetch(`http://localhost:3000/api/v1/categories/${id}`, { method: 'DELETE' })
    setCategories(categories.filter((c) => c.id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary mb-6">الفئات</h1>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl p-4 shadow-sm mb-6 flex gap-3">
        <input
          placeholder="اسم الفئة الجديدة"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 p-3 border rounded-xl"
          required
        />
        <button type="submit" className="bg-primary text-white px-6 py-3 rounded-xl flex items-center gap-2">
          <Plus size={18} /> إضافة
        </button>
      </form>

      <div className="space-y-3">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <GripVertical size={18} className="text-gray-400" />
              <div>
                <h3 className="font-bold">{cat.name}</h3>
                <p className="text-sm text-gray-500">{cat.dishes?.length || 0} أطباق</p>
              </div>
            </div>
            <button onClick={() => handleDelete(cat.id)} className="text-red-500 p-2 hover:bg-red-50 rounded-xl">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
