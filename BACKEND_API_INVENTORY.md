# 🛠️ ShopEase Backend API Inventory & Schema Audit

> **Base URL**: `http://localhost:5000` (Local) / `https://e-commerce-mern-stack-0okr.onrender.com` (Production)

This document provides a comprehensive specification of every API endpoint in the ShopEase MERN Stack backend codebase, grouped by feature area, along with a schema gap analysis highlighting unexposed or missing capabilities.

---

## 📋 Table of Contents
1. [Authentication & Password Management](#1-authentication--password-management)
2. [Products Management](#2-products-management)
3. [Product Reviews](#3-product-reviews)
4. [Categories Management](#4-categories-management)
5. [Orders & Checkout](#5-orders--checkout)
6. [Address Management](#6-address-management)
7. [Wishlist Management](#7-wishlist-management)
8. [Admin & User Management](#8-admin--user-management)
9. [Push Notifications](#9-push-notifications)
10. [AI Shopping Chatbot Assistant](#10-ai-shopping-chatbot-assistant)
11. [⚠️ Unexposed & Missing Features (Schema vs Route Audit)](#-unexposed--missing-features-schema-vs-route-audit)

---

## 🔒 1. Authentication & Password Management

### `POST /api/auth/register`
* **Description**: Register a new user account.
* **Auth Required**: No (Public)
* **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "secretpassword"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "_id": "60d21b4667d0d8992e610c85",
    "name": "John Doe",
    "email": "john@example.com",
    "isAdmin": false,
    "token": "eyJhbGciOiJIUzI1Ni..."
  }
  ```

---

### `POST /api/auth/login`
* **Description**: Authenticate user & get JWT token.
* **Auth Required**: No (Public)
* **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "secretpassword"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "_id": "60d21b4667d0d8992e610c85",
    "name": "John Doe",
    "email": "john@example.com",
    "isAdmin": false,
    "token": "eyJhbGciOiJIUzI1Ni..."
  }
  ```

---

### `POST /api/auth/forgot-password`
* **Description**: Request password reset OTP code.
* **Auth Required**: No (Public)
* **Request Body**:
  ```json
  {
    "email": "john@example.com"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "message": "OTP sent to your registered email (Simulated)",
    "otp": "4921"
  }
  ```

---

### `POST /api/auth/reset-password`
* **Description**: Reset password using OTP code.
* **Auth Required**: No (Public)
* **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "otp": "4921",
    "newPassword": "newsecretpassword"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "message": "Password has been reset successfully"
  }
  ```

---

## 📦 2. Products Management

### `GET /api/products`
* **Description**: Fetch all products with optional search keyword & category filtering.
* **Auth Required**: No (Public)
* **Query Parameters**:
  * `keyword` *(optional)*: String (Regex search by product name)
  * `category` *(optional)*: String (Category ObjectId)
* **Success Response (200 OK)**: Array of populated Product objects
  ```json
  [
    {
      "_id": "664731f1630e17659dc35368",
      "user": "664724b1630e17659dc35300",
      "name": "iPhone 15 Pro",
      "description": "Apple iPhone 15 Pro...",
      "price": 134900,
      "category": {
        "_id": "664730a0ff4d8485ccbf0548",
        "name": "Electronics",
        "image": "https://..."
      },
      "image": "https://...",
      "brand": "Apple",
      "stock": 15,
      "rating": 4.8,
      "numReviews": 124,
      "originalPrice": 140000,
      "discountPercent": 5,
      "offers": ["10% off on HDFC"],
      "deliveryDays": "2-4 Days",
      "inStock": true,
      "reviews": []
    }
  ]
  ```

---

### `GET /api/products/:id`
* **Description**: Fetch single product details by ID.
* **Auth Required**: No (Public)
* **URL Params**: `id` (Product ObjectId)
* **Success Response (200 OK)**: Populated Product object

---

### `POST /api/products`
* **Description**: Create a new product.
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **Request Body**:
  ```json
  {
    "name": "MacBook Pro M3",
    "description": "Powerful laptop",
    "price": 199999,
    "category": "664730a0ff4d8485ccbf0548",
    "image": "https://example.com/macbook.jpg",
    "brand": "Apple",
    "stock": 10,
    "originalPrice": 210000,
    "discountPercent": 5,
    "offers": ["Bank Cashback"],
    "deliveryDays": "3 Days",
    "inStock": true
  }
  ```
* **Success Response (201 Created)**: Created Product object

---

### `PUT /api/products/:id`
* **Description**: Update an existing product.
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Product ObjectId)
* **Request Body**: Partial or full fields (`name`, `description`, `price`, `stock`, etc.)
* **Success Response (200 OK)**: Updated Product object

---

### `DELETE /api/products/:id`
* **Description**: Remove a product from the database.
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Product ObjectId)
* **Success Response (200 OK)**:
  ```json
  {
    "message": "Product removed successfully"
  }
  ```

---

### `GET /api/products/categories/all`
* **Description**: Fetch array of distinct category ObjectIds used by products.
* **Auth Required**: No (Public)
* **Success Response (200 OK)**: `["664730a0ff4d8485ccbf0548", ...]`

---

## ⭐ 3. Product Reviews

### `POST /api/products/:id/reviews`
* **Description**: Add a review & rating to a product. Recalculates product rating & review count.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Product ObjectId)
* **Request Body**:
  ```json
  {
    "rating": 5,
    "comment": "Amazing quality product!"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "message": "Review added successfully"
  }
  ```

---

## 📂 4. Categories Management

### `GET /api/categories`
* **Description**: Fetch all categories.
* **Auth Required**: No (Public)
* **Success Response (200 OK)**: Array of Category objects (`_id`, `name`, `image`, `createdAt`)

---

### `POST /api/categories`
* **Description**: Create a new category.
* **Auth Required**: No (Public controller endpoint)
* **Request Body**:
  ```json
  {
    "name": "Electronics",
    "image": "https://example.com/icon.png"
  }
  ```
* **Success Response (201 Created)**: Created Category object

---

### `PUT /api/categories/:id`
* **Description**: Update an existing category.
* **Auth Required**: No (Public route)
* **URL Params**: `id` (Category ObjectId)
* **Request Body**:
  ```json
  {
    "name": "Updated Name",
    "image": "https://example.com/new-icon.png"
  }
  ```
* **Success Response (200 OK)**: Updated Category object

---

### `DELETE /api/categories/:id`
* **Description**: Delete a category by ID.
* **Auth Required**: No (Public route)
* **URL Params**: `id` (Category ObjectId)
* **Success Response (200 OK)**:
  ```json
  {
    "message": "Category deleted"
  }
  ```

---

## 🛒 5. Orders & Checkout

### `POST /api/orders`
* **Description**: Create a new order.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **Request Body**:
  ```json
  {
    "orderItems": [
      {
        "name": "iPhone 15 Pro",
        "qty": 1,
        "image": "https://...",
        "price": 134900,
        "product": "664731f1630e17659dc35368"
      }
    ],
    "shippingAddress": {
      "address": "123 Main St",
      "city": "Delhi",
      "pincode": "110001",
      "phone": "9876543210"
    },
    "totalPrice": 134900
  }
  ```
* **Success Response (201 Created)**: Created Order object (`_id`, `user`, `status: "Processing"`, `isPaid: false`, `isDelivered: false`)

---

### `GET /api/orders/myorders`
* **Description**: Fetch logged-in user's orders.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**: Array of user Order objects

---

### `GET /api/orders/:id`
* **Description**: Fetch specific order details by ID.
* **Auth Required**: Yes (Private User / Admin)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Order ObjectId)
* **Success Response (200 OK)**: Populated Order object with `user` (`name`, `email`)

---

### `GET /api/orders`
* **Description**: Fetch all orders across all users (Admin dashboard).
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**: Array of all Order objects

---

### `PUT /api/orders/:id/deliver`
* **Description**: Mark an order as delivered.
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Order ObjectId)
* **Success Response (200 OK)**: Updated Order object (`isDelivered: true`, `status: "Delivered"`, `deliveredAt`)

---

### `PUT /api/orders/:id/status`
* **Description**: Update status of an order (e.g., 'Shipped', 'Out for Delivery', 'Delivered').
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Order ObjectId)
* **Request Body**:
  ```json
  {
    "status": "Shipped"
  }
  ```
* **Success Response (200 OK)**: Updated Order object

---

## 📍 6. Address Management

### `GET /api/address`
* **Description**: Fetch logged-in user's saved shipping addresses.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**: Array of Address objects

---

### `POST /api/address`
* **Description**: Add a new shipping address to user profile.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **Request Body**:
  ```json
  {
    "fullName": "John Doe",
    "phone": "9876543210",
    "alternatePhone": "9123456789",
    "flat": "Flat 4B",
    "area": "Green Park",
    "city": "New Delhi",
    "state": "Delhi",
    "pincode": "110016",
    "type": "Home",
    "latitude": 28.55,
    "longitude": 77.20
  }
  ```
* **Success Response (200 OK)**: Updated array of addresses

---

### `PUT /api/address/:id`
* **Description**: Update an existing saved address.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Address Subdocument ObjectId)
* **Request Body**: Address fields (`fullName`, `phone`, `flat`, `city`, etc.)
* **Success Response (200 OK)**: `{"message": "Address Updated"}`

---

### `DELETE /api/address/:id`
* **Description**: Remove an address from user profile.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Address Subdocument ObjectId)
* **Success Response (200 OK)**: `{"message": "Address Deleted"}`

---

## ❤️ 7. Wishlist Management

### `GET /api/wishlist`
* **Description**: Get logged-in user's wishlist items with populated product details.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**: Array of populated Product objects

---

### `POST /api/wishlist`
* **Description**: Add a product to user's wishlist.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **Request Body**:
  ```json
  {
    "productId": "664731f1630e17659dc35368"
  }
  ```
* **Success Response (200 OK)**: `{"message": "Added to wishlist"}`

---

### `DELETE /api/wishlist/:id`
* **Description**: Remove a product from user's wishlist.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (Product ObjectId)
* **Success Response (200 OK)**: `{"message": "Removed"}`

---

## 👑 8. Admin & User Management

### `GET /api/users`
* **Description**: Fetch all registered users (excluding password).
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**: Array of User objects

---

### `GET /api/users/:id`
* **Description**: Fetch a single user by ID.
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (User ObjectId)
* **Success Response (200 OK)**: User object

---

### `DELETE /api/users/:id`
* **Description**: Delete a non-admin user account.
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **URL Params**: `id` (User ObjectId)
* **Success Response (200 OK)**: `{"message": "User removed"}`

---

## 🔔 9. Push Notifications

### `POST /api/users/push-token`
* **Description**: Save Expo push token for mobile push notifications.
* **Auth Required**: Yes (Private User)
* **Headers**: `Authorization: Bearer <token>`
* **Request Body**:
  ```json
  {
    "token": "ExponentPushToken[xxxxxx]"
  }
  ```
* **Success Response (200 OK)**: `{"message": "Push token saved successfully"}`

---

### `POST /api/users/push-broadcast`
* **Description**: Send a push notification broadcast to all registered devices via Expo API.
* **Auth Required**: Yes (Private / Admin only)
* **Headers**: `Authorization: Bearer <token>`
* **Request Body**:
  ```json
  {
    "title": "Flash Sale Live! 🔥",
    "body": "Up to 50% off on all electronics",
    "screen": "Products"
  }
  ```
* **Success Response (200 OK)**: `{"message": "Successfully sent broadcast to N devices"}`

---

## 🤖 10. AI Shopping Chatbot Assistant

### `POST /api/chat`
* **Description**: Smart AI Chatbot powered by OpenRouter (GPT model) with dynamic product catalog & user order context lookup.
* **Auth Required**: Optional (Public / Optional Bearer token for Order context)
* **Headers**: `Authorization: Bearer <token>` *(optional)*
* **Request Body**:
  ```json
  {
    "message": "show me laptops under 50000",
    "history": [
      { "type": "user", "text": "Hi" },
      { "type": "bot", "text": "Hello! How can I help you?" }
    ]
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "reply": "Here are the top matching laptops in our store...",
    "products": [
      {
        "_id": "6a0cb064675c75a70337de1c",
        "name": "Asus VivoBook 14",
        "price": 45999,
        "brand": "Asus"
      }
    ]
  }
  ```

---

## ⚠️ Unexposed & Missing Features (Schema vs Route Audit)

During the codebase audit of `models/` vs `routes/`, the following gaps, missing endpoints, and unexposed features were identified:

| Feature / Area | Schema / Model Field | Current Status | Missing API Route | Impact |
| :--- | :--- | :--- | :--- | :--- |
| **User Profile Management** | `name`, `email`, `password` in `User.js` | Unexposed | `GET /api/users/profile`<br>`PUT /api/users/profile` | Logged-in non-admin users cannot fetch or edit their profile details or change password without Admin intervention. |
| **Cart Persistence** | N/A | Missing | `GET /api/cart`<br>`POST /api/cart`<br>`DELETE /api/cart` | Cart is currently stored purely in React state / localStorage; no server-side cart sync across devices. |
| **Payment Gateway** | `isPaid`, `paidAt` in `Order.js` | Unexposed | `PUT /api/orders/:id/pay`<br>`POST /api/payments/checkout` | Payment processing endpoint does not exist. `isPaid` defaults to `false` and cannot be updated via API. |
| **Order Cancellation** | `status` in `Order.js` | Unexposed | `PUT /api/orders/:id/cancel` | Neither users nor admins have a dedicated endpoint to cancel an order or restock products. |
| **Review Management** | `reviews` array in `product.js` | Partially Exposed | `DELETE /api/products/:id/reviews/:reviewId`<br>`PUT /api/products/:id/reviews/:reviewId` | Reviews can be created (`POST /api/products/:id/reviews`), but cannot be updated or deleted by user or admin. |
| **Category Middleware Auth** | `Category` model | Security Gap | Admin protection missing on `POST`, `PUT`, `DELETE /api/categories` | Anyone (public) can create, edit, or delete categories without Admin authentication token. |
