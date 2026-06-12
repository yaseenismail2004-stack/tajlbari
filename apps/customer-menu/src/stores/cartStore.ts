import { create } from 'zustand'
import { CartItem } from '../pages/types'

interface CartState {
  items: CartItem[]
  restaurantId: string | null
  tableId: string | null
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, qty: number) => void
  clear: () => void
  setContext: (restaurantId: string, tableId: string) => void
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  restaurantId: null,
  tableId: null,
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id)
      if (existing) {
        return { items: state.items.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i)) }
      }
      return { items: [...state.items, item] }
    }),
  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
  updateQuantity: (id, qty) =>
    set((state) => ({ items: state.items.map((i) => (i.id === id ? { ...i, quantity: qty } : i)).filter((i) => i.quantity > 0) })),
  clear: () => set({ items: [] }),
  setContext: (restaurantId, tableId) => set({ restaurantId, tableId }),
}))
