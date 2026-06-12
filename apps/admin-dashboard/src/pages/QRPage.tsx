import { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { QrCode, Download, Plus } from 'lucide-react'

export default function QRPage() {
  const user = useAuthStore((s) => s.user)
  const [tables, setTables] = useState<any[]>([])
  const [count, setCount] = useState(1)

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/tables/restaurant/${user?.restaurantId}`).then((r) => r.json()).then(setTables)
  }, [user])

  const generate = async () => {
    const res = await fetch('http://localhost:3000/api/v1/tables/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ restaurantId: user?.restaurantId, count }),
    })
    const newTables = await res.json()
    setTables([...tables, ...newTables])
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary mb-6">QR Codes</h1>

      <div className="bg-white rounded-2xl p-4 shadow-sm mb-6 flex items-center gap-3">
        <input
          type="number"
          min={1}
          max={50}
          value={count}
          onChange={(e) => setCount(parseInt(e.target.value) || 1)}
          className="w-20 p-3 border rounded-xl text-center"
        />
        <button onClick={generate} className="flex-1 bg-primary text-white p-3 rounded-xl flex items-center justify-center gap-2">
          <Plus size={18} /> توليد QR Codes
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map((table) => (
          <div key={table.id} className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="font-bold text-secondary mb-2">طاولة {table.tableNumber}</p>
            {table.qrCodeUrl ? (
              <img src={table.qrCodeUrl} alt={`QR ${table.tableNumber}`} className="w-full aspect-square mb-2" />
            ) : (
              <div className="w-full aspect-square bg-gray-100 rounded-xl flex items-center justify-center mb-2">
                <QrCode size={48} className="text-gray-400" />
              </div>
            )}
            <a href={table.qrCodeUrl} download={`qr-${table.tableNumber}.png`} className="text-sm text-primary flex items-center justify-center gap-1">
              <Download size={14} /> تحميل
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
