import json
import uuid
import time
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import os
import webbrowser

# In-memory database
class InMemoryDB:
    def __init__(self):
        self.users = {}
        self.restaurants = {}
        self.categories = {}
        self.dishes = {}
        self.tables = {}
        self.orders = {}
        self.tokens = {}
        self._seed()
    
    def _seed(self):
        # Seed restaurant
        rest_id = str(uuid.uuid4())
        self.restaurants[rest_id] = {
            "id": rest_id,
            "name": "مطعم التجربة",
            "description": "مطعم تجريبي لتجربة تجلبري",
            "address": "الرياض، السعودية",
            "phone": "+966 50 000 0000",
            "logoUrl": None,
            "brandColors": {"primary": "#FF6B35", "secondary": "#2B2D42"},
            "subscriptionPlan": "PREMIUM",
            "status": "TRIAL",
            "trialEndsAt": time.time() + 14 * 86400,
        }
        
        # Seed categories
        cats = ["المقبلات", "الأطباق الرئيسية", "الحلويات", "المشروبات"]
        cat_ids = []
        for i, name in enumerate(cats):
            cid = str(uuid.uuid4())
            self.categories[cid] = {"id": cid, "name": name, "sortOrder": i, "isActive": True, "restaurantId": rest_id}
            cat_ids.append(cid)
        
        # Seed dishes
        dishes_data = [
            {
                "name": "بيتزا بيبروني",
                "description": "عجينة طازجة، صلصة مارينارا، جبنة موزاريلا، بيبروني إيطالي",
                "price": 49.0,
                "size": "وسط",
                "calories": 850,
                "ingredients": ["عجينة", "صلصة طماطم", "موزاريلا", "بيبروني"],
                "images": ["https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400"],
                "arEnabled": True,
                "categoryId": cat_ids[1],
            },
            {
                "name": "برجر لحم أنغوس",
                "description": "لحم أنغوس 200غ، جبنة شيدر، خس، طماطم، صلصة خاصة",
                "price": 59.0,
                "size": "200غ",
                "calories": 950,
                "ingredients": ["لحم أنغوس", "خبز بريوش", "شيدر", "خس", "طماطم"],
                "images": ["https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400"],
                "arEnabled": True,
                "categoryId": cat_ids[1],
            },
            {
                "name": "سلطة سيزر",
                "description": "خس رومين، دجاج مشوي، جبنة بارميزان، خبز محمص، صلصة سيزر",
                "price": 39.0,
                "size": "كبير",
                "calories": 450,
                "ingredients": ["خس رومين", "دجاج", "بارميزان", "خبز محمص"],
                "images": ["https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400"],
                "arEnabled": False,
                "categoryId": cat_ids[0],
            },
            {
                "name": "تشيز كيك",
                "description": "تشيز كيك نيويورك مع صوص توت بري",
                "price": 29.0,
                "size": "شريحة",
                "calories": 420,
                "ingredients": ["جبنة كريم", "بسكويت", "توت بري"],
                "images": ["https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400"],
                "arEnabled": False,
                "categoryId": cat_ids[2],
            },
        ]
        for d in dishes_data:
            did = str(uuid.uuid4())
            self.dishes[did] = {**d, "id": did, "restaurantId": rest_id, "isActive": True, "model3dUrl": None, "createdAt": time.time()}
        
        # Seed tables
        for i in range(1, 4):
            tid = str(uuid.uuid4())
            self.tables[tid] = {
                "id": tid,
                "tableNumber": str(i),
                "qrCodeUrl": f"https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=http://localhost:8080/menu/{rest_id}?table={tid}",
                "isActive": True,
                "restaurantId": rest_id,
            }
    
    def get_dish(self, did):
        return self.dishes.get(did)
    
    def get_dishes_by_restaurant(self, rid):
        return [d for d in self.dishes.values() if d["restaurantId"] == rid and d["isActive"]]
    
    def get_categories_by_restaurant(self, rid):
        cats = [c for c in self.categories.values() if c["restaurantId"] == rid]
        cats.sort(key=lambda x: x["sortOrder"])
        for c in cats:
            c["dishes"] = [d for d in self.dishes.values() if d["categoryId"] == c["id"] and d["isActive"]]
        return cats
    
    def get_restaurant(self, rid):
        r = self.restaurants.get(rid)
        if r:
            r = dict(r)
            r["categories"] = self.get_categories_by_restaurant(rid)
            r["tables"] = [t for t in self.tables.values() if t["restaurantId"] == rid]
        return r

DB = InMemoryDB()

# API Routes
class APIHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass  # Suppress logs
    
    def _send_json(self, status, data):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))
    
    def _read_body(self):
        content_length = int(self.headers.get('Content-Length', 0))
        if content_length > 0:
            return json.loads(self.rfile.read(content_length).decode('utf-8'))
        return {}
    
    def do_OPTIONS(self):
        self._send_json(200, {})
    
    def do_GET(self):
        path = urlparse(self.path).path
        
        if path == '/health':
            self._send_json(200, {"status": "ok", "timestamp": time.time()})
            return
        
        if path.startswith('/api/v1/dishes/restaurant/'):
            rid = path.split('/')[-1]
            self._send_json(200, DB.get_dishes_by_restaurant(rid))
            return
        
        if path.startswith('/api/v1/dishes/'):
            did = path.split('/')[-1]
            d = DB.get_dish(did)
            if d:
                self._send_json(200, d)
            else:
                self._send_json(404, {"error": "Not found"})
            return
        
        if path.startswith('/api/v1/categories/restaurant/'):
            rid = path.split('/')[-1]
            self._send_json(200, DB.get_categories_by_restaurant(rid))
            return
        
        if path.startswith('/api/v1/restaurants/'):
            rid = path.split('/')[-1]
            r = DB.get_restaurant(rid)
            if r:
                self._send_json(200, r)
            else:
                self._send_json(404, {"error": "Not found"})
            return
        
        if path.startswith('/api/v1/tables/restaurant/'):
            rid = path.split('/')[-1]
            self._send_json(200, [t for t in DB.tables.values() if t["restaurantId"] == rid])
            return
        
        if path.startswith('/api/v1/orders/'):
            oid = path.split('/')[-1]
            o = DB.orders.get(oid)
            if o:
                self._send_json(200, o)
            else:
                self._send_json(404, {"error": "Not found"})
            return
        
        if path.startswith('/api/v1/orders/restaurant/'):
            rid = path.split('/')[-1]
            self._send_json(200, [o for o in DB.orders.values() if o["restaurantId"] == rid])
            return
        
        self._send_json(404, {"error": "Not found"})
    
    def do_POST(self):
        path = urlparse(self.path).path
        body = self._read_body()
        
        if path == '/api/v1/auth/register':
            uid = str(uuid.uuid4())
            DB.users[uid] = {
                "id": uid,
                "email": body.get("email"),
                "name": body.get("name"),
                "role": body.get("role", "RESTAURANT_OWNER"),
            }
            token = str(uuid.uuid4())
            DB.tokens[token] = uid
            self._send_json(200, {
                "token": token,
                "user": DB.users[uid]
            })
            return
        
        if path == '/api/v1/auth/login':
            for u in DB.users.values():
                if u["email"] == body.get("email"):
                    token = str(uuid.uuid4())
                    DB.tokens[token] = u["id"]
                    self._send_json(200, {"token": token, "user": u})
                    return
            self._send_json(401, {"error": "Invalid credentials"})
            return
        
        if path == '/api/v1/orders':
            oid = str(uuid.uuid4())
            items = body.get("items", [])
            total = 0
            order_items = []
            for item in items:
                d = DB.get_dish(item.get("dishId"))
                if d:
                    total += d["price"] * item.get("quantity", 1)
                    order_items.append({
                        "dish": d,
                        "quantity": item.get("quantity", 1),
                        "price": d["price"],
                        "notes": item.get("notes")
                    })
            
            tid = body.get("tableId")
            table = DB.tables.get(tid, {"tableNumber": "?"})
            
            DB.orders[oid] = {
                "id": oid,
                "status": "PENDING",
                "totalAmount": total,
                "notes": body.get("notes"),
                "tableId": tid,
                "restaurantId": body.get("restaurantId"),
                "table": table,
                "items": order_items,
                "createdAt": time.time(),
            }
            self._send_json(200, DB.orders[oid])
            return
        
        self._send_json(404, {"error": "Not found"})
    
    def do_PATCH(self):
        path = urlparse(self.path).path
        body = self._read_body()
        
        if '/orders/' in path and '/status' in path:
            oid = path.split('/orders/')[1].split('/')[0]
            o = DB.orders.get(oid)
            if o:
                o["status"] = body.get("status", o["status"])
                self._send_json(200, o)
            else:
                self._send_json(404, {"error": "Not found"})
            return
        
        self._send_json(404, {"error": "Not found"})


def run_server(port=3000):
    server = HTTPServer(('0.0.0.0', port), APIHandler)
    print(f"🚀 Test API Server running on http://localhost:{port}")
    print(f"📊 Health check: http://localhost:{port}/health")
    print(f"🍽️  Restaurant: http://localhost:{port}/api/v1/restaurants/<id>")
    print(f"\nPress Ctrl+C to stop")
    server.serve_forever()

if __name__ == '__main__':
    run_server()
