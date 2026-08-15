# 📊 ShopEase Frontend vs Backend Gap Analysis

This document presents a complete audit comparing the **Backend API Inventory** (`BACKEND_API_INVENTORY.md`) against the **React Frontend Codebase** (`client/src`).

---

## 🟢 1. Features Fully Implemented on the Website

The following features have complete backend API integration and user interface components on the web application:

| Feature Area | Backend Endpoints Used | Frontend Page / Component | Description |
| :--- | :--- | :--- | :--- |
| **User Registration** | `POST /api/auth/register` | [`Register.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Register.jsx) | Full user registration with validation, error handling, JWT token storage in `localStorage` & `AuthContext`. |
| **User Login** | `POST /api/auth/login` | [`Login.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Login.jsx) | Authentication with email & password, JWT token & user session management. |
| **Product Browsing & Search** | `GET /api/products` | [`Home.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Home.jsx) | Catalog listing, live keyword search, dynamic category filtering, price slider, and price/rating sorting. |
| **Product Detail View** | `GET /api/products/:id` | [`ProductDetail.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/ProductDetail.jsx) | Detailed product specification view, stock check, price display, and "Add to Cart" integration. |
| **Admin Product CRUD** | `POST /api/products`<br>`PUT /api/products/:id`<br>`DELETE /api/products/:id` | [`AdminDashboard.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/AdminDashboard.jsx) | Complete product creation form, inline editing form, and product deletion modal/actions. |
| **Order Placement** | `POST /api/orders` | [`Checkout.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Checkout.jsx) | Cart payload transform, shipping address collection, and order submission to backend database. |
| **User Order History** | `GET /api/orders/myorders` | [`MyOrders.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/MyOrders.jsx) | Tabular list of past orders for logged-in user with status badges. |
| **Order Details View** | `GET /api/orders/:id` | [`OrderDetail.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/OrderDetail.jsx) | Itemized receipt view showing shipping address, item breakdown, delivery status, and order total. |
| **Admin Order Management** | `GET /api/orders`<br>`PUT /api/orders/:id/deliver` | [`AdminDashboard.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/AdminDashboard.jsx) | Overview stats for revenue/orders, viewing all customer orders, and marking orders as delivered. |
| **Admin User Management** | `GET /api/users`<br>`DELETE /api/users/:id` | [`AdminDashboard.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/AdminDashboard.jsx) | User directory listing, role badges (Admin vs User), and deleting customer accounts. |
| **AI Shopping Chatbot** | `POST /api/chat` | [`ChatBot.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/components/ChatBot.jsx) | Floating AI chatbot widget powered by OpenRouter for product recommendations & order assistance. |

---

## 🟡 2. Features Where Backend Exists but Frontend UI is Missing or Partial

The backend provides endpoints for the following features, but the React frontend either lacks a UI entirely or only implements them partially:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND VS FRONTEND GAPS                          │
├──────────────────────────────┬───────────────────────────────┬──────────────┤
│ Feature Area                 │ Backend Route                 │ UI Status    │
├──────────────────────────────┼───────────────────────────────┼──────────────┤
│ 🔑 Forgot / Reset Password   │ POST /api/auth/forgot-password│ ❌ Missing   │
│                              │ POST /api/auth/reset-password │              │
├──────────────────────────────┼───────────────────────────────┼──────────────┤
│ ⭐ Product Reviews & Ratings  │ POST /api/products/:id/reviews│ ❌ Missing   │
├──────────────────────────────┼───────────────────────────────┼──────────────┤
│ 📍 Saved Address Book        │ GET, POST, PUT, DELETE        │ ⚠️ Partial   │
│                              │ /api/address                  │ (Text inputs)│
├──────────────────────────────┼───────────────────────────────┼──────────────┤
│ ❤️ Wishlist System            │ GET, POST, DELETE             │ ❌ Missing   │
│                              │ /api/wishlist                 │              │
├──────────────────────────────┼───────────────────────────────┼──────────────┤
│ 📂 Category CRUD Admin       │ GET, POST, PUT, DELETE        │ ⚠️ Partial   │
│                              │ /api/categories               │ (Read-only)  │
├──────────────────────────────┼───────────────────────────────┼──────────────┤
│ 🚚 Granular Order Status     │ PUT /api/orders/:id/status    │ ⚠️ Partial   │
│                              │                               │ (Deliver only)│
├──────────────────────────────┼───────────────────────────────┼──────────────┤
│ 🔔 Admin Push Notifications  │ POST /api/users/push-broadcast│ ❌ Missing   │
└──────────────────────────────┴───────────────────────────────┴──────────────┘
```

### Detailed Feature Gaps:

1. **Password Reset OTP Flow**:
   - *Backend*: Has `/api/auth/forgot-password` (generates 4-digit OTP) and `/api/auth/reset-password` (verifies OTP & updates password).
   - *Frontend*: `Login.jsx` has no "Forgot Password?" link. There are no pages to enter email for OTP or enter OTP to set a new password.

2. **Product Reviews & Ratings Submission**:
   - *Backend*: Has `POST /api/products/:id/reviews` (validates duplicate reviews, computes average rating).
   - *Frontend*: `ProductDetail.jsx` displays static average rating stars (`⭐ 4.8`), but has **no review submission form**, star picker, or list of user review comments.

3. **Saved Shipping Address Book**:
   - *Backend*: Has full `/api/address` CRUD endpoints for storing user addresses with subdocument IDs.
   - *Frontend*: `Checkout.jsx` renders raw text input boxes each time instead of fetching saved addresses from `/api/address` or allowing users to select/save addresses.

4. **Wishlist System**:
   - *Backend*: Has `/api/wishlist` (get populated wishlist, add product ID, remove product ID).
   - *Frontend*: No Wishlist page, no Navbar link, and no heart icon toggle button on `ProductCard.jsx` or `ProductDetail.jsx`.

5. **Admin Categories Management**:
   - *Backend*: Has `/api/categories` CRUD endpoints (`GET`, `POST`, `PUT`, `DELETE`).
   - *Frontend*: `Home.jsx` extracts categories dynamically from products array, but `AdminDashboard.jsx` has no "Categories" management tab to add category images, edit names, or delete categories.

6. **Granular Order Status Tracking**:
   - *Backend*: Has `PUT /api/orders/:id/status` accepting statuses like `'Processing'`, `'Shipped'`, `'Out for Delivery'`, `'Delivered'`.
   - *Frontend*: `AdminDashboard.jsx` only calls `/api/orders/:id/deliver` (binary Delivered vs Processing). There is no dropdown to set custom shipment statuses.

7. **Admin Push Notification Broadcast**:
   - *Backend*: Has `POST /api/users/push-broadcast` to send push notifications via Expo to mobile devices.
   - *Frontend*: `AdminDashboard.jsx` has no interface to compose and send broadcast push notifications.

---

## 🛠️ 3. Recommended Pages & Components to Create / Modify

To achieve 100% feature completeness between frontend and backend, the following modifications and new components are required:

### 🆕 New Pages & Components to Create:

1. **[`client/src/pages/ForgotPassword.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/ForgotPassword.jsx)** *(New Page)*:
   - Form to enter email address.
   - Calls `POST /api/auth/forgot-password`.
   - Redirects to Reset Password page passing email state.

2. **[`client/src/pages/ResetPassword.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/ResetPassword.jsx)** *(New Page)*:
   - Form to enter received OTP code and new password.
   - Calls `POST /api/auth/reset-password`.
   - On success, redirects to `/login`.

3. **[`client/src/pages/Wishlist.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Wishlist.jsx)** *(New Page)*:
   - Fetches saved wishlist items using `GET /api/wishlist`.
   - Renders product grid with "Remove from Wishlist" and "Move to Cart" buttons.

4. **`client/src/components/AddressSelector.jsx`** *(New Component)*:
   - Fetches saved addresses using `GET /api/address`.
   - Renders radio buttons for quick selection during Checkout.
   - Form modal to add new address via `POST /api/address`.

---

### ✏️ Existing Pages & Components to Modify:

1. **[`client/src/pages/Login.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Login.jsx)**:
   - Add a `<Link to="/forgot-password">Forgot Password?</Link>` helper link beneath password field.

2. **[`client/src/pages/ProductDetail.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/ProductDetail.jsx)**:
   - Add **Customer Reviews section** below product specifications.
   - Render existing reviews list (`name`, `rating` stars, `comment`, `createdAt`).
   - Add **"Write a Review" form** (1-5 Star selector + comment textarea) submitting to `POST /api/products/:id/reviews`.

3. **[`client/src/pages/Home.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Home.jsx)** & **[`ProductCard`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Home.jsx#L69-L143)**:
   - Add ❤️ Heart icon button on each product card.
   - Toggle wishlist state by calling `POST /api/wishlist` or `DELETE /api/wishlist/:id`.

4. **[`client/src/components/Navbar.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/components/Navbar.jsx)**:
   - Add ❤️ **Wishlist** navigation link alongside Cart & My Orders for logged-in users.

5. **[`client/src/pages/Checkout.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/Checkout.jsx)**:
   - Integrate `AddressSelector` component to allow choosing from saved addresses (`GET /api/address`) or entering a new shipping address.

6. **[`client/src/pages/AdminDashboard.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/pages/AdminDashboard.jsx)**:
   - **Categories Tab**: Add tab to list, create (`POST /api/categories`), edit (`PUT /api/categories/:id`), and delete (`DELETE /api/categories/:id`) categories.
   - **Order Status Dropdown**: Replace binary "Mark Delivered" button with a status selector dropdown calling `PUT /api/orders/:id/status` ('Processing', 'Shipped', 'Out for Delivery', 'Delivered').
   - **Broadcast Push Notification Tab**: Add form with `Title`, `Message Body`, and `Target Screen` calling `POST /api/users/push-broadcast`.

7. **[`client/src/App.jsx`](file:///d:/vaibhav%20projects/shopease/client/src/App.jsx)**:
   - Register routes for `/forgot-password`, `/reset-password`, and `/wishlist`.
