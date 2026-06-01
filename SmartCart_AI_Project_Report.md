# SmartCart AI - Project Report Documentation

## 1. Project Title
**SmartCart AI - An Intelligent Agentic E-Commerce Platform**

## 2. Introduction about Project and their objective
**Introduction:**
Traditional e-commerce platforms often rely on static search mechanisms and nested categories, which can lead to friction in the user experience. "SmartCart AI" is a next-generation e-commerce web application that integrates an autonomous Large Language Model (LLM) agent directly into the core shopping workflow. Built on the MERN stack and powered by the Groq SDK (Llama 3), it replaces standard navigation with an intelligent "Shopping Assistant." Unlike conventional chatbots, this assistant autonomously performs state-modifying actions like adding items to the cart, searching the database, and managing the checkout process.

**Objectives:**
- To develop an intelligent shopping assistant capable of understanding and executing multi-intent natural language commands.
- To create a frictionless, conversational shopping experience that minimizes manual navigation.
- To implement robust state management where AI-generated directives instantly update the UI.
- To build a fully functional e-commerce foundation including user authentication, product catalog, cart/wishlist management, and an Admin Dashboard.

## 3. SRS (System Requirement Specification)
**Functional Requirements:**
- **User Authentication:** Secure registration and login using JWT.
- **Product Management:** Admin capabilities to add, edit, and remove products.
- **AI Shopping Assistant:** A conversational interface that processes user prompts to manage cart, wishlist, and product searches.
- **Order Management:** Checkout process, order history, and status tracking.
- **Admin Dashboard:** Real-time data metrics for revenue and user management.

**Non-Functional Requirements:**
- **Performance:** Fast response times for AI interactions using Groq's high-speed inference.
- **Usability:** Modern, intuitive dark-theme UI with fluid animations.
- **Scalability:** Modular MERN architecture capable of handling growing product catalogs and user bases.
- **Security:** Secure API endpoints, password hashing, and safe handling of AI context data.

**Hardware & Software Requirements:**
- **Frontend:** React.js, Tailwind CSS, Framer Motion.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB.
- **AI Integration:** Groq SDK (Llama 3 model).

## 4. Process Logic
The core innovation of SmartCart AI is its Agentic UI process logic:
1. **Context Gathering:** The React frontend captures the user's prompt and current session context (cart items, active catalog).
2. **Intent Parsing:** The Node.js backend receives this data and constructs a precise prompt for the Llama 3 model via the Groq SDK.
3. **AI Decision Making:** The LLM acts as an orchestrator, determining the user's intent and generating a structured JSON response (e.g., `{"action": "add_to_cart", "productId": "123", "quantity": 2}`).
4. **State Execution:** The backend sends the JSON directive back to the frontend.
5. **UI Update:** The React Context API instantly translates the directive into a UI state change, providing immediate visual feedback to the user.

## 5. Gantt Chart
```mermaid
gantt
    title SmartCart AI Project Development Schedule
    dateFormat  YYYY-MM-DD
    section Requirement & Design
    Requirement Analysis     :a1, 2026-01-01, 14d
    UI/UX Design & Prototyping:a2, after a1, 14d
    section Frontend Development
    React App Setup          :b1, after a2, 7d
    Core Components & Pages  :b2, after b1, 21d
    section Backend & AI
    Node.js/Express Setup    :c1, after a2, 7d
    Database Schema Design   :c2, after c1, 7d
    Groq SDK/LLM Integration :c3, after c2, 14d
    section Integration & Testing
    Agentic UI Integration   :d1, after c3, 14d
    System Testing           :d2, after d1, 14d
    Deployment               :d3, after d2, 7d
```

## 6. Data Dictionary
**1. Users Collection**
| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier for the user |
| `name` | String | Full name of the user |
| `email` | String | Unique email address |
| `password` | String | Hashed password |
| `role` | String | 'user' or 'admin' |

**2. Products Collection**
| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier for the product |
| `name` | String | Product name |
| `description`| String | Detailed product description |
| `price` | Number | Product price |
| `stock` | Number | Available inventory count |
| `category` | String | Product category |

**3. Orders Collection**
| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier for the order |
| `user_id` | ObjectId | Reference to the Users collection |
| `products` | Array | List of product IDs and quantities |
| `total_amount`| Number | Total cost of the order |
| `status` | String | 'Pending', 'Shipped', 'Delivered' |

## 7. DFD (Data Flow Diagram)

**Level 0 DFD (Context Diagram)**
```mermaid
graph TD
    User([User]) -- "Search Queries / Commands" --> System[SmartCart AI System]
    System -- "Product Results / Cart Updates" --> User
    System -- "Product Data / User Data" --> DB[(MongoDB)]
    DB -- "Query Results" --> System
    System -- "Prompt & Context" --> LLM[Groq LLM API]
    LLM -- "Structured JSON Intent" --> System
    Admin([Admin]) -- "Manage Products / View Stats" --> System
```

## 8. ER-DIAGRAM
```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ CART_ITEM : has
    USER ||--o{ WISHLIST : maintains
    PRODUCT ||--o{ ORDER_ITEM : included_in
    PRODUCT ||--o{ CART_ITEM : added_to
    PRODUCT ||--o{ WISHLIST : saved_in
    ORDER ||--|{ ORDER_ITEM : contains

    USER {
        ObjectId _id
        String name
        String email
        String password
        String role
    }
    PRODUCT {
        ObjectId _id
        String name
        Number price
        Number stock
        String category
    }
    ORDER {
        ObjectId _id
        ObjectId user_id
        Number total_amount
        String status
        Date created_at
    }
```

## 9. Interface
The SmartCart AI interface is designed with a modern, futuristic aesthetic emphasizing usability and visual excellence:
- **Design System:** Sleek dark-theme UI built with Tailwind CSS, featuring subtle glassmorphism effects and neon accent colors.
- **Animations:** Fluid micro-interactions and page transitions powered by Framer Motion.
- **AI Chat Component:** A persistent, non-intrusive chat window that allows users to interact with the shopping assistant via text or voice.
- **Admin Dashboard:** A comprehensive interface featuring data visualizations (charts/graphs) for revenue tracking, inventory management, and user analytics.
- **Responsive Layout:** Mobile-first approach ensuring seamless operation across all device sizes.

## 10. Expected Report Generation of Project
The system is expected to generate the following critical reports:
- **Sales & Revenue Reports (Admin):** Daily, weekly, and monthly breakdowns of total sales, popular products, and revenue trends.
- **Inventory Status Reports (Admin):** Alerts for low-stock items and overall inventory valuation.
- **User Activity Logs (Admin):** Insights into AI assistant usage, common user queries, and intent parsing success rates.
- **Order Invoices (User):** Downloadable PDF receipts detailing purchased items, taxes, and shipping information for individual users.

## 11. Future Scope of Project
- **Voice Commerce Integration:** Enabling fully hands-free shopping through advanced Speech-to-Text and Text-to-Speech capabilities.
- **Predictive AI:** Utilizing machine learning to predict user purchasing patterns and proactively suggest restocking or personalized bundles.
- **Multilingual Support:** Expanding the LLM prompts to understand and assist users in various regional languages.
- **AR Product Preview:** Integrating Augmented Reality to allow users to visualize products in their physical space before purchasing.

## 12. Reference
1. **React Documentation:** https://react.dev/
2. **Node.js & Express.js:** https://nodejs.org/, https://expressjs.com/
3. **MongoDB:** https://www.mongodb.com/docs/
4. **Groq Cloud & Llama 3:** https://console.groq.com/docs/quickstart
5. **Tailwind CSS:** https://tailwindcss.com/docs
6. **Framer Motion:** https://www.framer.com/motion/
