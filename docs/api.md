# API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication

All protected endpoints require a Bearer token:
```
Authorization: Bearer <token>
```

### POST /auth/register
Register a new user.
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Restaurant Owner",
  "role": "RESTAURANT_OWNER"
}
```

### POST /auth/login
Login and get token.
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### GET /auth/me
Get current user info.

## Restaurants

### GET /restaurants
List all restaurants.

### GET /restaurants/:id
Get restaurant details with categories and dishes.

### POST /restaurants
Create a new restaurant.
```json
{
  "name": "My Restaurant",
  "description": "Best food in town",
  "address": "123 Main St",
  "phone": "+966501234567"
}
```

## Categories

### GET /categories/restaurant/:restaurantId
Get categories for a restaurant.

### POST /categories
Create a category.
```json
{
  "name": "Main Courses",
  "restaurantId": "uuid",
  "sortOrder": 0
}
```

## Dishes

### GET /dishes/restaurant/:restaurantId
Get dishes for a restaurant.

### POST /dishes
Create a dish.
```json
{
  "name": "Pizza Pepperoni",
  "description": "Fresh dough...",
  "price": 49.00,
  "size": "Large",
  "calories": 850,
  "ingredients": ["dough", "tomato", "cheese"],
  "images": ["https://example.com/pizza.jpg"],
  "arEnabled": true,
  "categoryId": "uuid",
  "restaurantId": "uuid"
}
```

## Tables & QR

### POST /tables/generate
Generate QR codes for tables.
```json
{
  "restaurantId": "uuid",
  "count": 5
}
```

## Orders

### POST /orders
Create an order.
```json
{
  "tableId": "uuid",
  "restaurantId": "uuid",
  "items": [
    { "dishId": "uuid", "quantity": 2, "notes": "No onions" }
  ],
  "notes": "Birthday celebration"
}
```

### GET /orders/:id
Get order by ID.

### GET /orders/restaurant/:restaurantId
Get orders for a restaurant.

### PATCH /orders/:id/status
Update order status.
```json
{
  "status": "PREPARING"
}
```

## Upload

### POST /upload/image
Upload an image (multipart/form-data, field name: `file`).

### POST /upload/3d
Upload a 3D model (multipart/form-data, field name: `file`).

## Order Status Values
- `PENDING` - New order
- `CONFIRMED` - Confirmed by restaurant
- `PREPARING` - Being prepared
- `READY` - Ready for serving
- `SERVED` - Served to customer
- `CANCELLED` - Cancelled
