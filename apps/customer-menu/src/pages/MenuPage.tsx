import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useCartStore } from '../stores/cartStore'
import { Dish, Category } from './types'

export default function MenuPage() {
  const { restaurantId } = useParams()
  const [searchParams] = useSearchParams()
  const tableId = searchParams.get('table')
  const [categories, setCategories] = useState<Category[]>([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const cart = useCartStore((s) => s.items)

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/categories/restaurant/${restaurantId}`)
      .then((r) => r.json())
      .then((data) => {
        setCategories(data)
        setLoading(false)
      })
  }, [restaurantId])

  if (loading) return <div className="p-8 text-center">جاري التحميل...</div>

  const allDishes = categories.flatMap((c) => c.dishes)
  const displayed = activeCategory === 'all' ? allDishes : categories.find((c) => c.id === activeCategory)?.dishes || []

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-primary text-white p-4 rounded-b-3xl shadow-lg">
        <h1 className="text-xl font-bold">قائمة الطعام</h1>
        {tableId && <p className="text-sm opacity-90">طاولة #{tableId.slice(0, 4)}</p>}
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto p-4 pb-2 scrollbar-hide">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${activeCategory === 'all' ? 'bg-primary text-white' : 'bg-white text-secondary border'}`}
        >
          الكل
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${activeCategory === c.id ? 'bg-primary text-white' : 'bg-white text-secondary border'}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Dishes Grid */}
      <div className="grid grid-cols-2 gap-4 p-4">
        {displayed.map((dish: Dish) => (
          <a
            key={dish.id}
            href={`/dish/${dish.id}?restaurant=${restaurantId}&table=${tableId}`}
            className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition"
          >
            <div className="aspect-square bg-gray-100 relative">
              {dish.images?.[0] ? (
                <img src={dish.images[0]} alt={dish.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">🍽️</div>
              )}
              {dish.arEnabled && (
                <span className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">AR</span>
              )}
            </div>
            <div className="p-3">
              <h3 className="font-bold text-secondary text-sm">{dish.name}</h3>
              <p className="text-primary font-bold mt-1">{Number(dish.price).toFixed(2)} ريال</p>
              {dish.size && <p className="text-xs text-gray-500">{dish.size}</p>}
            </div>
          </a>
        ))}
      </div>

      {/* Cart FAB */}
      {cart.length > 0 && (
        <a
          href="/cart"
          className="fixed bottom-4 left-4 right-4 bg-primary text-white p-4 rounded-2xl shadow-lg flex items-center justify-between"
        >
          <span className="font-bold">السلة ({cart.length})</span>
          <span>{cart.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0).toFixed(2)} ريال</span>
        </a>
      )}
    </div>
  )
}
