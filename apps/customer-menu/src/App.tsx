import { Routes, Route } from 'react-router-dom'
import MenuPage from './pages/MenuPage'
import DishPage from './pages/DishPage'
import CartPage from './pages/CartPage'
import ARPage from './pages/ARPage'
import OrderStatusPage from './pages/OrderStatusPage'

function App() {
  return (
    <div className="min-h-screen bg-[#FDF8F5]">
      <Routes>
        <Route path="/menu/:restaurantId" element={<MenuPage />} />
        <Route path="/dish/:dishId" element={<DishPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/ar/:dishId" element={<ARPage />} />
        <Route path="/order-status/:orderId" element={<OrderStatusPage />} />
        <Route path="/" element={<div className="p-8 text-center">Scan QR to open menu</div>} />
      </Routes>
    </div>
  )
}

export default App
