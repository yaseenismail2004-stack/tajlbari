import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useCartStore } from '../stores/cartStore'
import { Dish } from './types'
import { ShoppingCart, Box, ArrowLeft } from 'lucide-react'

export default function DishPage() {
  const { dishId } = useParams()
  const [searchParams] = useSearchParams()
  const restaurantId = searchParams.get('restaurant')
  const tableId = searchParams.get('table')
  const [dish, setDish] = useState<Dish | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')
  const addItem = useCartStore((s) => s.addItem)
  const setContext = useCartStore((s) => s.setContext)

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/dishes/${dishId}`)
      .then((r) => r.json())
      .then(setDish)
    if (restaurantId && tableId) setContext(restaurantId, tableId)
  }, [dishId, restaurantId, tableId, setContext])

  if (!dish) return <div className="p-8 text-center">جاري التحميل...</div>

  const handleAdd = () => {
    addItem({ ...dish, quantity, notes })
  }

  return (
    <div className="pb-24">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-gray-100">
        {dish.images?.[0] ? (
          <img src={dish.images[0]} alt={dish.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🍽️</div>
        )}
        <a href={`/menu/${restaurantId}?table=${tableId}`} className="absolute top-4 right-4 bg-white/90 p-2 rounded-full shadow">
          <ArrowLeft size={20} />
        </a>
      </div>

      <div className="p-4">
        <h1 className="text-2xl font-bold text-secondary">{dish.name}</h1>
        <p className="text-primary font-bold text-xl mt-2">{Number(dish.price).toFixed(2)} ريال</p>
        {dish.size && <p className="text-sm text-gray-500 mt-1">الحجم: {dish.size}</p>}
        {dish.calories && <p className="text-sm text-gray-500">{dish.calories} سعرة</p>}
        <p className="text-gray-600 mt-3 leading-relaxed">{dish.description}</p>

        {dish.ingredients && dish.ingredients.length > 0 && (
          <div className="mt-4">
            <h3 className="font-bold text-sm mb-2">المكونات:</h3>
            <div className="flex flex-wrap gap-2">
              {dish.ingredients.map((ing) => (
                <span key={ing} className="bg-accent/30 text-secondary px-3 py-1 rounded-full text-sm">{ing}</span>
              ))}
            </div>
          </div>
        )}

        {/* AR Button */}
        {dish.arEnabled && dish.model3dUrl && (
          <a
            href={`/ar/${dish.id}?model=${encodeURIComponent(dish.model3dUrl)}`}
            className="mt-6 flex items-center justify-center gap-2 bg-secondary text-white p-4 rounded-2xl font-bold"
          >
            <Box size={20} />
            شوف الطبق على طاولتك (AR)
          </a>
        )}

        {/* Quantity */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-full bg-gray-100 font-bold text-lg">-</button>
          <span className="text-xl font-bold w-8 text-center">{quantity}</span>
          <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-full bg-gray-100 font-bold text-lg">+</button>
        </div>

        {/* Notes */}
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="ملاحظات خاصة (بدون بصل، زيادة حار...)"
          className="w-full mt-4 p-3 border rounded-xl text-sm"
          rows={2}
        />
      </div>

      {/* Add to Cart */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
        <button
          onClick={handleAdd}
          className="w-full bg-primary text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2"
        >
          <ShoppingCart size={20} />
          أضف للسلة - {(Number(dish.price) * quantity).toFixed(2)} ريال
        </button>
      </div>
    </div>
  )
}
