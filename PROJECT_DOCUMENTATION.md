# 🛍️ ShopEase – Complete Technical & Architectural Documentation

> **Project Name**: ShopEase – Full-Stack MERN E-Commerce Ecosystem with AI Assistant  
> **Author**: Vaibhav Sharma  
> **Repository**: [Vaibhav75058/e-commerce-mern-stack](https://github.com/Vaibhav75058/e-commerce-mern-stack)  
> **Live Web App (Vercel)**: Configured with SPA Routing & Centralized API Base URL  
> **Live Backend API (Render)**: `https://e-commerce-mern-stack-0okr.onrender.com`  
> **Mobile App (Expo)**: `D:\vaibhav projects\SE-mobile\shopease-mobile`  

---

## 📑 Table of Contents
1. [Executive Summary & System Architecture](#1-executive-summary--system-architecture)
2. [Tech Stack & System Components](#2-tech-stack--system-components)
3. [Project Directory Structure](#3-project-directory-structure)
4. [Authentication, Security & Session Mechanics](#4-authentication-security--session-mechanics)
5. [E-Commerce Core Modules (Detailed Working)](#5-e-commerce-core-modules-detailed-working)
   - [Product Catalog, Search & Dynamic Filtering](#51-product-catalog-search--dynamic-filtering)
   - [Cart & Checkout System](#52-cart--checkout-system)
   - [Order Lifecycle & Status Management](#53-order-lifecycle--status-management)
   - [Wishlist & Saved Address Book](#54-wishlist--saved-address-book)
6. [Admin Control Panel & Operations](#6-admin-control-panel--operations)
7. [AI Shopping Chatbot Architecture](#7-ai-shopping-chatbot-architecture)
8. [Mobile Push Notifications System](#8-mobile-push-notifications-system)
9. [Database Schema & Data Models](#9-database-schema--data-models)
10. [Cloud Deployment & Resilience Strategy](#10-cloud-deployment--resilience-strategy)
11. [Local Development Setup Guide](#11-local-development-setup-guide)

---

## 1. Executive Summary & System Architecture

**ShopEase** is an end-to-end, multi-platform e-commerce ecosystem designed with modern MERN Stack architecture. It comprises:
1. **Node.js / Express Backend**: A RESTful API server handling authentication, product catalogs, customer orders, user management, wishlist/addresses, push notifications, and AI completions.
2. **MongoDB Atlas Database**: A cloud-hosted NoSQL document store storing products, categories, users, orders, and nested schemas.
3. **React.js Web Application**: A single-page web app built with React 19, Vite, and Context API for global state management.
4. **React Native (Expo) Mobile Application**: A cross-platform iOS/Android mobile app with hardware-encrypted token storage (`SecureStore`) and push notification integration.

### 📐 High-Level System Architecture Diagram

```
┌───────────────────────────┐         ┌───────────────────────────┐
│     React 19 Web App      │         │   React Native Mobile     │
│   (Vite / React Router)   │         │    (Expo / SecureStore)   │
└─────────────┬─────────────┘         └─────────────┬─────────────┘
              │                                     │
              │         HTTP REST / JSON            │
              └──────────────────┬──────────────────┘
                                 │
                                 ▼
                   ┌───────────────────────────┐
                   │  Node.js / Express Server │
                   │    (Hosted on Render)     │
                   └─────────────┬─────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│  MongoDB Atlas   │    │ OpenRouter AI API│    │ Expo Push Server │
│ (Cloud Database) │    │  (GPT Integration)│   │  (Notifications) │
└──────────────────┘    └──────────────────┘    └──────────────────┘
```

---

## 2. Tech Stack & System Components

### 🖥️ Frontend (Web & Mobile)
- **Web**: React.js (v19), React Router DOM (v7), Context API (AuthContext, CartContext), Axios, Custom CSS & Tailwind CSS styling, Vite build engine.
- **Mobile**: React Native (v0.76+), Expo SDK 52, React Navigation, Expo SecureStore, Expo Notifications API.

### ⚙️ Backend (Server & API)
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js (v5)
- **Database Driver**: Mongoose ODM (v9)
- **Security & Auth**: JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`), CORS policy management.
- **Environment Management**: `dotenv` with automatic `.env` loading.

### ☁️ Cloud & Services
- **Database Cloud**: MongoDB Atlas (M0 Multi-Region Cluster).
- **Backend Hosting**: Render Web Service (`index.js`).
- **Frontend Hosting**: Vercel Single-Page Application (`vercel.json` SPA rewrites).
- **AI Model**: OpenRouter API gateway accessing `openai/gpt-3.5-turbo`.

---

## 3. Project Directory Structure

```
shopease/
│
├── client/                     # React Frontend Web App
│   ├── public/                 # Static assets & SPA redirects (_redirects)
│   ├── src/
│   │   ├── components/         # Reusable UI (Navbar, HeroBanner, ChatBot)
│   │   ├── context/            # Global State (AuthContext, CartContext)
│   │   ├── pages/              # Views (Home, Login, Register, ProductDetail,
│   │   │                       #        Cart, Checkout, MyOrders, OrderDetail, Admin)
│   │   ├── config.js           # Centralized API Base URL configuration
│   │   ├── App.jsx             # Main router & routes definition
│   │   └── main.jsx            # Entry point rendering App provider tree
│   ├── vercel.json             # Vercel SPA routing configuration
│   └── package.json            # Client dependencies
│
├── server/                     # Express Backend API Server
│   ├── config/
│   │   └── db.js               # MongoDB connection with graceful error handling
│   ├── controllers/            # Business Logic Handlers
│   │   ├── authController.js   # Login, Register, Forgot/Reset Password
│   │   ├── productController.js# Products CRUD, Categories, Reviews
│   │   ├── orderController.js  # Order placement, status tracking, delivery
│   │   ├── userController.js   # User directory, push token registration
│   │   ├── addressController.js# Saved addresses subdocument CRUD
│   │   ├── wishlistController.js# Wishlist array management
│   │   └── categoryController.js# Dedicated Category CRUD
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT verification (protect) & Admin role check (isAdmin)
│   ├── models/                 # Mongoose Data Schemas
│   │   ├── User.js             # User schema with embedded addresses & wishlist
│   │   ├── product.js          # Product schema with embedded reviews array
│   │   ├── Order.js            # Order schema with items & shipping address
│   │   └── category.js         # Category schema
│   ├── routes/                 # Express API Endpoints
│   │   ├── authRoutes.js       # /api/auth
│   │   ├── productRoutes.js    # /api/products
│   │   ├── orderRoutes.js      # /api/orders
│   │   ├── userRoutes.js       # /api/users
│   │   ├── addressRoutes.js    # /api/address
│   │   ├── wishlistRoutes.js   # /api/wishlist
│   │   ├── categoryRoutes.js   # /api/categories
│   │   └── chatRoutes.js       # /api/chat
│   ├── .env                    # Environment keys (PORT, MONGO_URI, JWT_SECRET, etc.)
│   ├── seeder.js               # Database population script
│   └── index.js                # Server initialization & route mounts
│
├── package.json                # Root package.json for Render cloud build execution
├── BACKEND_API_INVENTORY.md    # Complete API Contract specification
├── GAP_ANALYSIS.md             # Web App feature audit
└── RESUME_PROJECT_CONTENT.md   # ATS-friendly bullet points & interview questions
```

---

## 4. Authentication, Security & Session Mechanics

### 🔐 1. Password Hashing (`User.js`)
User passwords are never stored in plain text. Before saving a user document to MongoDB, a Mongoose `pre('save')` hook intercepts the operation:
```javascript
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
```
When a user attempts to log in, `user.matchPassword(enteredPassword)` executes `bcrypt.compare()` to verify credentials securely.

### 🔑 2. JSON Web Token (JWT) Generation & Verification
Upon successful login or registration, the backend signs a JWT token encoded with the user's `_id`:
```javascript
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};
```
This token is sent to the client and saved in `localStorage` (Web) or `SecureStore` (Mobile). 

### 🛡️ 3. Auth Middleware (`authMiddleware.js`)
Protected routes require the `Authorization: Bearer <token>` header. The `protect` middleware decodes the token and attaches the user document (minus password) to `req.user`:
- **`protect`**: Validates JWT token signature and loads user profile into memory.
- **`isAdmin`**: Verifies that `req.user.isAdmin === true`. If false, returns `403 Forbidden`.

### 📩 4. OTP Password Reset Mechanics
1. User requests password reset via `POST /api/auth/forgot-password` with their email.
2. The backend generates a random 4-digit code (`Math.floor(1000 + Math.random() * 9000)`), stores `resetPasswordOTP` and `resetPasswordOTPExpires` (15-minute validity) on the User document.
3. User submits email, OTP, and new password to `POST /api/auth/reset-password`. If OTP matches and hasn't expired, the password is updated and OTP is cleared.

---

## 5. E-Commerce Core Modules (Detailed Working)

### 5.1 Product Catalog, Search & Dynamic Filtering

#### 🔍 Working Mechanism:
- When `Home.jsx` loads, it triggers `fetchProducts()`, sending an HTTP GET request to `/api/products?keyword=`.
- The backend executes regex pattern matching:
  ```javascript
  const keyword = req.query.keyword
    ? { name: { $regex: req.query.keyword, $options: 'i' } }
    : {};
  ```
- **Category Extraction**: On the frontend, unique category names are dynamically computed from product data (`getCategoryName`) to render horizontal category chips and sidebar filters without throwing React object child rendering errors.
- **Filtering Pipeline**: Products are filtered client-side by:
  1. Selected Category (`selectedCategory === 'All' || catName === selectedCategory`)
  2. Maximum Price Slider (`product.price <= priceRange`)
  3. Search Keyword across product name, brand, description, and category.
  4. Sorting: Price Low-to-High, Price High-to-Low, or Top Rated.

---

### 5.2 Cart & Checkout System

#### 🛒 Cart Working Mechanism:
- Managed via `CartContext.jsx` using React Context API.
- Stores cart items in `cartItems` state and synchronizes with `localStorage` (`cartItems`).
- **Quantity Controls**: `updateQty(id, delta)` allows users to increment (`+1`) or decrement (`-1`) item quantities directly in the cart drawer. If quantity reaches 0, the item is removed automatically.
- Calculates `totalItems` and `totalPrice` dynamically across all cart items.

#### 📦 Checkout Working Mechanism:
1. User clicks "Proceed to Checkout" from `Cart.jsx`. If not logged in, redirected to `/login`.
2. On `Checkout.jsx`, the component automatically calls `GET /api/address` using the logged-in user's Bearer token to fetch saved shipping addresses (Home, Work, etc.).
3. User can select a saved address with a single click or type a new delivery address into text inputs.
4. Clicking "Confirm & Place Order" formats the order payload:
   ```json
   {
     "orderItems": [
       {
         "name": "MacBook Air M3",
         "qty": 1,
         "image": "https://...",
         "price": 114900,
         "product": "6a08b92cbb10b696e4b4cc7d"
       }
     ],
     "shippingAddress": {
       "address": "Flat 4B, Green Park",
       "city": "New Delhi",
       "pincode": "110016",
       "phone": "9876543210"
     },
     "totalPrice": 114900
   }
   ```
5. Sends HTTP POST request to `/api/orders`. Upon success, clears the cart (`clearCart()`) and redirects to `/order/:id`.

---

### 5.3 Order Lifecycle & Status Management

#### 📈 Order States:
- **`Processing`** *(Default upon creation)*: `isPaid: false`, `isDelivered: false`.
- **`Shipped` / `Out for Delivery`**: Updated by Admin via `PUT /api/orders/:id/status`.
- **`Delivered`**: Updated via `PUT /api/orders/:id/deliver` or status update (`isDelivered: true`, `deliveredAt: Date.now()`).

#### 📦 Views:
- **Customer Order History (`MyOrders.jsx`)**: Calls `GET /api/orders/myorders` to display tabular summary of user orders.
- **Order Receipt Page (`OrderDetail.jsx`)**: Calls `GET /api/orders/:id` to show itemized breakdown, shipping details, and delivery status badge.

---

### 5.4 Wishlist & Saved Address Book

- **Wishlist**: The `User` model contains an array of `Product` ObjectIds (`wishlist: [{ type: ObjectId, ref: 'Product' }]`).
  - `GET /api/wishlist`: Returns user's wishlist populated with Product documents.
  - `POST /api/wishlist`: Pushes product ID to array if not already present.
  - `DELETE /api/wishlist/:id`: Filters out product ID from array.
- **Address Book**: Embedded subdocument array `addresses: [addressSchema]` in `User.js`.
  - Supports `fullName`, `phone`, `flat`, `area`, `city`, `state`, `pincode`, `type` ('Home'/'Work'), and GPS coordinates (`latitude`, `longitude`).

---

## 6. Admin Control Panel & Operations

Accessible exclusively to users with `isAdmin: true` at `/admin` ([`AdminDashboard.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/AdminDashboard.jsx)):

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       ADMIN DASHBOARD METRICS SUMMARY                       │
├───────────────────┬───────────────────┬───────────────────┬─────────────────┤
│ Total Orders      │ Total Revenue     │ Total Users       │ Total Products  │
│ (Orders count)    │ (Sum totalPrice)  │ (Users count)     │ (Products count)│
├───────────────────┴───────────────────┴───────────────────┴─────────────────┤
│ Delivered Orders: N                    Pending Orders: N                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

### ⚙️ Admin Capabilities:
1. **Overview Dashboard**: Evaluates real-time business metrics using `Promise.all` fetching `/api/orders`, `/api/products`, and `/api/users`.
2. **Product Management**:
   - Create new products with complete attributes (`name`, `price`, `stock`, `brand`, `category`, `image`, `deliveryDays`, `discountPercent`).
   - Inline Product Editor to update stock, price, images, or details.
   - Delete products from MongoDB store.
3. **Order Dispatching**: View all customer orders across the platform and click "Mark Delivered" to set `isDelivered = true`.
4. **User Management**: Inspect customer directory and delete test/unauthorized user accounts (Admin accounts protected from deletion).

---

## 7. AI Shopping Chatbot Architecture

The floating AI chatbot ([`ChatBot.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/components/ChatBot.jsx)) sends messages to backend route `/api/chat`.

```
User Query ("show me laptops")
       │
       ▼
Express `/api/chat` Route
       │
       ├─► 1. MongoDB Query: Category Regex Search & Product Matching
       ├─► 2. Order Context Query (If user is logged in & asking about orders)
       ├─► 3. Prompt Construction: Formats System Prompt with live DB data
       │
       ▼
OpenRouter API (`openai/gpt-3.5-turbo`)
       │
       ▼
Response Payload: { reply: "...", products: [...] }
       │
       ▼
Frontend Chat Window renders AI reply + Interactive Product Cards
```

---

## 8. Mobile Push Notifications System

- **Token Registration**: When user logs into mobile app, `Expo Notifications API` gets the device token (`ExponentPushToken[xxxx]`) and posts it to `/api/users/push-token`.
- **Broadcast Dispatch**: Admin triggers `POST /api/users/push-broadcast` with `{ title, body, screen }`.
- Backend retrieves all registered `pushToken` strings from MongoDB and transmits payload to Expo Push Notification Server (`https://exp.host/--/api/v2/push/send`).

---

## 9. Database Schema & Data Models

### 👤 User Schema (`models/User.js`)
```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  addresses: [addressSchema],
  wishlist: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  pushToken: { type: String, default: "" },
  resetPasswordOTP: { type: String, default: "" },
  resetPasswordOTPExpires: { type: Date }
}
```

### 📦 Product Schema (`models/product.js`)
```javascript
{
  user: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  categoryImage: { type: String, default: "" },
  image: { type: String, required: true },
  brand: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
  reviews: [reviewSchema],
  rating: { type: Number, required: true, default: 0 },
  numReviews: { type: Number, required: true, default: 0 },
  originalPrice: { type: Number, default: 0 },
  discountPercent: { type: Number, default: 0 },
  offers: [{ type: String }],
  deliveryDays: { type: String, default: "2-4 Days" },
  inStock: { type: Boolean, default: true }
}
```

### 🧾 Order Schema (`models/Order.js`)
```javascript
{
  user: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  orderItems: [{
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    product: { type: Schema.Types.ObjectId, required: true, ref: 'Product' }
  }],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true },
    phone: { type: String, required: true }
  },
  totalPrice: { type: Number, required: true, default: 0 },
  isPaid: { type: Boolean, default: false },
  isDelivered: { type: Boolean, default: false },
  paidAt: { type: Date },
  deliveredAt: { type: Date },
  status: { type: String, default: 'Processing' }
}
```

---

## 10. Cloud Deployment & Resilience Strategy

1. **Root `package.json`**: Enables Render Cloud to execute `npm install --prefix server` and `node server/index.js` seamlessly from repository root.
2. **Graceful Database Error Handling (`db.js`)**: Prevents server process crashes (`process.exit(1)`) during database cold-starts or Atlas network latency.
3. **Vercel Single-Page Rewrites (`vercel.json`)**: Ensures client-side routing (`React Router`) does not trigger 404 errors on browser page reloads.
4. **Centralized API Base Config (`config.js`)**: Dynamically resolves `VITE_API_URL` environment variables with automatic fallback to live Render backend.

---

## 11. Local Development Setup Guide

### Prerequisites
- Node.js (v18+)
- Git
- MongoDB Atlas Account / Connection String

### 1️⃣ Run Backend Server
```bash
cd server
npm install
npm run dev
```
*Backend will run on `http://localhost:5000`*

### 2️⃣ Run Frontend Web App
```bash
cd client
npm install
npm run dev
```
*Frontend will run on `http://localhost:5173` or `http://localhost:5174`*

### 3️⃣ Run Mobile App (Optional)
```bash
cd shopease-mobile
npm install
npx expo start
```
*Scan QR code using Expo Go app on iOS/Android.*
