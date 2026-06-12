export interface Dish {
  id: string
  name: string
  description?: string
  price: number
  size?: string
  calories?: number
  ingredients?: string[]
  images: string[]
  model3dUrl?: string
  arEnabled: boolean
  categoryId: string
}

export interface Category {
  id: string
  name: string
  sortOrder: number
  dishes: Dish[]
}

export interface CartItem extends Dish {
  quantity: number
  notes?: string
}

export interface Order {
  id: string
  status: string
  totalAmount: number
  items: { dish: Dish; quantity: number; price: number }[]
  createdAt: string
}
