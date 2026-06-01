# SmartCart-AI — Data Flow Diagram (DFD)

**Project:** AI-powered e-commerce platform (React Frontend + Node.js/Express Backend + MongoDB)

**Notation:** Gane & Sarson style  
- `○` / rounded box = **Process**  
- `▭` = **External Entity**  
- `═` open-ended box = **Data Store**  
- `→` labeled arrow = **Data Flow**

---

## Level 0 DFD (Context Diagram)

Single central process representing the entire **SmartCart-AI System**. All external interactions are shown at the boundary.

```mermaid
flowchart LR
    subgraph entities [External Entities]
        U[("Customer<br/>(User)")]
        A[("Administrator")]
        G[("Google OAuth")]
        F[("Firebase Auth<br/>(Phone OTP)")]
        R[("Razorpay<br/>Payment Gateway")]
        Q[("Groq AI<br/>LLM API")]
    end

    P0(("0<br/>SmartCart-AI<br/>System"))

    U -->|"Registration / Login credentials"| P0
    U -->|"Profile, wishlist, settings"| P0
    U -->|"Browse, search, view products"| P0
    U -->|"Cart items, delivery location"| P0
    U -->|"Payment request (amount)"| P0
    U -->|"AI chat messages, cart context"| P0

    P0 -->|"JWT token, user profile"| U
    P0 -->|"Product catalog, recommendations"| U
    P0 -->|"Order confirmation, order history"| U
    P0 -->|"Payment order ID, verification result"| U
    P0 -->|"AI replies, navigation, product cards"| U

    A -->|"Admin commands (grant/revoke, stats)"| P0
    P0 -->|"Dashboard stats, user activity"| A
    A -->|"Product create / bulk upload"| P0

    P0 -->|"OAuth redirect request"| G
    G -->|"User profile & email"| P0

    P0 -->|"Phone verification (client-side)"| F
    F -->|"Verified phone identity"| P0

    P0 -->|"Create payment order"| R
    R -->|"Order ID, payment ID, signature"| P0

    P0 -->|"Prompt + product context"| Q
    Q -->|"JSON AI response (intent, actions)"| P0
```

### Level 0 — Summary Table

| External Entity | Inputs to System | Outputs from System |
|-----------------|------------------|---------------------|
| **Customer** | Credentials, profile data, browse/cart/order requests, AI messages | Auth token, products, orders, payments status, AI answers |
| **Administrator** | Product management, admin access control | Analytics, user activity, admin list |
| **Google OAuth** | Authenticated user identity | OAuth handshake |
| **Firebase Auth** | Phone OTP verification | Verified phone session |
| **Razorpay** | Payment completion data | Payment order creation |
| **Groq AI** | Chat completion requests | Structured AI JSON |

---

## Level 1 DFD (System Decomposition)

Process **0** is decomposed into **6 major processes** aligned with backend modules (`/api/auth`, `/api/products`, `/api/orders`, `/api/payment`, `/api/ai`, `/api/recommend`, `/api/activity`, `/api/chat`, `/api/admin`).

### Data Stores (MongoDB)

| ID | Name | Contents |
|----|------|----------|
| **D1** | Users | name, email, password, phone, role, wishlist, addresses, settings |
| **D2** | Products | title, price, category, image, reviews, ratings |
| **D3** | Orders | user, products, totalPrice, status, location, payment info |
| **D4** | User Activity | viewedProducts, searches, cartItems |
| **D5** | Chat History | user, messages (user/assistant roles) |

---

### Level 1 — Main Diagram

```mermaid
flowchart TB
    U[("Customer")]
    AD[("Administrator")]
    G[("Google OAuth")]
    F[("Firebase Auth")]
    RZ[("Razorpay")]
    GQ[("Groq AI")]

    P1(("1.0<br/>User Auth &<br/>Profile Mgmt"))
    P2(("2.0<br/>Product Catalog<br/>Mgmt"))
    P3(("3.0<br/>Order<br/>Processing"))
    P4(("4.0<br/>Payment<br/>Processing"))
    P5(("5.0<br/>AI &<br/>Personalization"))
    P6(("6.0<br/>Admin &<br/>Analytics"))

    D1[("D1 Users")]
    D2[("D2 Products")]
    D3[("D3 Orders")]
    D4[("D4 Activity")]
    D5[("D5 Chat")]

    U -->|"Register / Login / OTP / Profile / Wishlist"| P1
    P1 -->|"JWT, user data"| U
    P1 <-->|"Read/Write user record"| D1
    G <-->|"OAuth profile"| P1
    F <-->|"Phone verify"| P1

    U -->|"Browse, search, rate product"| P2
    AD -->|"Create / bulk products"| P2
    P2 -->|"Product list, details, categories"| U
    P2 <-->|"CRUD products"| D2

    U -->|"Place order, track order"| P3
    P3 -->|"Order details, history"| U
    P3 -->|"Read product prices"| D2
    P3 <-->|"Create/read orders"| D3
    P3 -->|"User ID"| D1

    U -->|"Payment amount"| P4
    P4 -->|"Razorpay order + key"| U
    P4 <-->|"Create order / verify signature"| RZ
    P4 -->|"Payment verified"| P3

    U -->|"Product view event"| P5
    U -->|"AI message + cart context"| P5
    P5 -->|"Recommendations, chat reply"| U
    P5 <-->|"View history"| D4
    P5 -->|"Read products for scoring"| D2
    P5 <-->|"Chat messages"| D5
    P5 -->|"User profile context"| D1
    P5 <-->|"LLM request/response"| GQ

    AD -->|"Grant/revoke admin, view stats"| P6
    P6 -->|"Stats, activity reports"| AD
    P6 -->|"Read"| D1
    P6 -->|"Read"| D2
    P6 -->|"Read"| D3
    P6 -->|"Read"| D4
    P6 -->|"Update admin role"| D1
```

---

## Process Details (Level 1)

### 1.0 User Authentication & Profile Management
**API:** `/api/auth`  
**Functions:** register, login, Google OAuth, phone OTP, profile update, wishlist

| Flow | Description |
|------|-------------|
| Customer → P1 | email/password, phone, profile fields |
| P1 → D1 | Store hashed password, wishlist, addresses, settings |
| P1 → Customer | JWT token + user object |
| Google ↔ P1 | OAuth callback → create/find user |
| Firebase ↔ P1 | Client-side phone auth (frontend) |

---

### 2.0 Product Catalog Management
**API:** `/api/products`  
**Functions:** list, search, categories, suggestions, reviews; admin create/bulk

| Flow | Description |
|------|-------------|
| Customer → P2 | browse filters, product ID, review rating |
| Admin → P2 | new product data, bulk CSV/JSON |
| P2 ↔ D2 | Read/write product documents |
| P2 → Customer | product array, single product, categories |

---

### 3.0 Order Processing
**API:** `/api/orders`  
**Functions:** placeOrder, getMyOrders, trackOrder

| Flow | Description |
|------|-------------|
| Customer → P3 | product IDs, location, paymentMethod, paymentStatus |
| P3 → D2 | Fetch product prices for total |
| P3 → D3 | Create order record |
| P3 → Customer | order JSON, tracking status |

---

### 4.0 Payment Processing
**API:** `/api/payment`  
**Functions:** createRazorpayOrder, verifyPayment

| Flow | Description |
|------|-------------|
| Customer → P4 | cart total amount |
| P4 → Razorpay | Create INR payment order |
| Razorpay → P4 | order_id, payment_id, signature |
| P4 → Customer | Verification success/failure |
| P4 → P3 | (implicit) Customer places order after successful verify |

---

### 5.0 AI & Personalization Engine
**API:** `/api/ai`, `/api/chat`, `/api/recommend`, `/api/activity`  
**Functions:** Smart AI (Groq), rule-based chat filter, activity-based recommendations, view tracking

| Flow | Description |
|------|-------------|
| Customer → P5 | product view (POST /activity/view) |
| P5 → D4 | Append viewed product ID |
| Customer → P5 | message + cartContext + currentRoute |
| P5 → D5 | Save chat history |
| P5 → Groq | System prompt + catalog + user context |
| Groq → P5 | JSON: intent, replyText, actions (navigate, search, cart) |
| P5 → D2 | Product lookup for navigation/search |
| P5 → Customer | AI response, recommended products |
| P5 → D2 | Score products by category + recency |

---

### 6.0 Admin & Analytics
**API:** `/api/admin`  
**Functions:** stats, user activity, grant/revoke admin (super admin only)

| Flow | Description |
|------|-------------|
| Admin → P6 | email for grant/revoke |
| P6 → D1 | Update `role` field |
| P6 → Admin | total users, orders, products, recent activity |

---

## Simplified ASCII — Level 0

```
                    ┌─────────────┐
   Registration ──►│             │──► JWT / Products
   Orders      ──►│      0      │──► Order Status
   AI Chat     ──►│  SmartCart  │──► AI Responses
                    │    -AI      │
   Admin Cmd   ──►│   System    │──► Dashboard Stats
                    │             │
 Google OAuth ◄──►│             │◄──► Razorpay
 Firebase OTP ◄──►│             │◄──► Groq AI
                    └─────────────┘
                          ▲
                    Customer / Admin
```

---

## Simplified ASCII — Level 1

```
  Customer ─────┬──────────────────────────────────────────┐
                │                                          │
                ▼                                          ▼
         ┌──────────┐    ┌──────────┐    ┌──────────┐   ┌──────────┐
         │  1.0     │    │  2.0     │    │  3.0     │   │  5.0     │
         │  Auth &  │    │ Product  │    │  Order   │   │ AI &     │
         │ Profile  │    │ Catalog  │    │ Process  │   │ Recommend│
         └────┬─────┘    └────┬─────┘    └────┬─────┘   └────┬─────┘
              │               │               │              │
              ▼               ▼               ▼              ▼
            [D1 Users]    [D2 Products]   [D3 Orders]   [D4 Activity]
                                                    [D5 Chat]
                │               ▲               ▲
                │          ┌────┴─────┐    ┌────┴─────┐
                │          │  4.0     │    │  6.0     │◄── Admin
                │          │ Payment  │    │  Admin   │
                │          └────┬─────┘    └──────────┘
                │               │
                └───────────────┴── Razorpay / Google / Firebase / Groq
```

---

## Mapping: Code → DFD

| Backend Route | Level 1 Process |
|---------------|-----------------|
| `/api/auth/*` | 1.0 |
| `/api/products/*` | 2.0 |
| `/api/orders/*` | 3.0 |
| `/api/payment/*` | 4.0 |
| `/api/ai`, `/api/chat`, `/api/recommend`, `/api/activity` | 5.0 |
| `/api/admin/*` | 6.0 |

| Frontend Pages | Primary Process |
|----------------|-----------------|
| `/auth` | 1.0 |
| `/store`, `/product/:id`, `/wishlist` | 2.0, 5.0 |
| `/cart` | 4.0 → 3.0 |
| `/orders` | 3.0 |
| `/profile` | 1.0 |
| `/admin` | 6.0, 2.0 |
| AI Chat Widget | 5.0 |

---

*Generated from SMARTCART-AI codebase analysis (BACKEND + FRONTEND).*
