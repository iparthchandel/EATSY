# EATSY V4 - Complete Codebase Analysis

**Project Name:** EATSY V4 - Food Delivery Application  
**Repository:** https://github.com/NakulGupta2004/EATSY_V4  
**Current Branch:** main  
**Analysis Date:** November 15, 2025

---

## 📋 Executive Summary

EATSY V4 is a full-stack **food delivery web application** built with modern web technologies. It follows a **monorepo structure** with separate frontend and backend applications that work together to provide a complete e-commerce food delivery platform.

**Key Features:**
- User authentication & authorization with role-based access (user/admin)
- Restaurant and dish browsing with search functionality
- Shopping cart and order management
- Order tracking and delivery status updates
- Blog/community features
- Admin dashboard for restaurant/dish management
- Image upload and management system
- Address management for deliveries
- Favorites/bookmarks functionality
- AI-powered chatbot (Gemini AI integration)

---

## 🏗️ Project Architecture

### Overall Structure
```
EATSY_V4/
├── BACKEND/              # Node.js + Express server
├── FRONTEND/             # React + Vite application
├── package.json          # Root workspace config
└── BACKEND_IMAGE_UPLOAD_SETUP.md
```

### Tech Stack Comparison

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Runtime** | Node.js | ≥14.0.0 | Backend server runtime |
| **Backend Framework** | Express.js | ^4.18.2 | REST API server |
| **Database** | MongoDB | - | NoSQL document database |
| **Frontend Framework** | React | ^18.3.1 | UI library |
| **Build Tool** | Vite | - | Frontend build & dev server |
| **Styling** | Tailwind CSS | - | Utility-first CSS framework |
| **UI Component Library** | Shadcn/ui | - | Pre-built React components |
| **Package Manager** | Bun | - | Fast npm alternative |
| **Form Handling** | React Hook Form | ^7.53.0 | Efficient form management |
| **HTTP Client** | Axios | ^1.9.0 | Promise-based HTTP client |
| **Auth** | JWT (jsonwebtoken) | ^9.0.0 | Token-based authentication |
| **Password Hashing** | bcryptjs | ^2.4.3 | Secure password encryption |
| **AI Integration** | Google Generative AI | ^0.24.1 | Gemini AI for chatbot |
| **Animations** | Framer Motion | ^12.9.2 | Advanced motion library |
| **Logging** | Morgan | ^1.10.0 | HTTP request logging |
| **File Upload** | Multer | ^2.0.2 | Multipart file handling |
| **Image Processing** | Sharp | ^0.34.3 | Image resizing/optimization |
| **Async Utilities** | Express Async Handler | ^1.2.0 | Async/await middleware |

---

## 🗂️ Directory Structure Deep Dive

### BACKEND Structure

```
BACKEND/
├── server.js                 # Main server file, Express setup
├── start.js                  # Application starter
├── seedOrders.js             # Database seeding for orders
├── package.json              # Backend dependencies
│
├── config/
│   └── db.js                 # Database connection configuration
│
├── controllers/              # Business logic for each feature
│   ├── authController.js     # User registration, login, token validation
│   ├── dishController.js     # CRUD for dishes
│   ├── restaurantController.js # CRUD for restaurants
│   ├── orderController.js    # Order creation, retrieval, status updates
│   ├── addressController.js  # User address management
│   ├── favoriteController.js # Favorite/bookmark functionality
│   ├── blogController.js     # Blog post management
│   └── imageController.js    # Image upload & storage
│
├── middleware/               # Express middleware functions
│   ├── auth.js              # JWT authentication middleware
│   ├── authMiddleware.js    # Additional auth logic
│   ├── errorMiddleware.js   # Centralized error handling
│   └── imageUpload.js       # Multer configuration for file uploads
│
├── models/                   # Mongoose schemas
│   ├── User.js              # User schema with role support
│   ├── Order.js             # Order with items, payment, delivery info
│   ├── Dish.js              # Dish/menu item schema
│   ├── Restaurant.js        # Restaurant information
│   ├── Address.js           # Delivery addresses
│   ├── Favorite.js          # User favorites
│   ├── BlogPost.js          # Blog posts
│   ├── Comment.js           # Comments on blog posts
│   └── Image.js             # Image metadata storage
│
├── routes/                   # API endpoint definitions
│   ├── authRoutes.js        # /api/auth/*
│   ├── dishRoutes.js        # /api/dishes/*
│   ├── restaurantRoutes.js  # /api/restaurants/*
│   ├── orderRoutes.js       # /api/orders/*
│   ├── addressRoutes.js     # /api/addresses/*
│   ├── favoriteRoutes.js    # /api/favorites/*
│   ├── blogRoutes.js        # /api/blog/*
│   └── imageRoutes.js       # /api/images/*
│
├── seeders/                  # Database seed scripts
│   ├── seedDatabase.js      # Main seeder coordinator
│   ├── seedUser.js          # Create default users
│   ├── seedAdmin.js         # Create admin user
│   ├── seedAddresses.js     # Create sample addresses
│   └── seedOrders.js        # Create sample orders
│
├── uploads/                  # Image storage directory
│   └── [uploaded-images]    # Static file serving
│
└── utils/
    └── generateToken.js     # JWT token generation utility
```

### FRONTEND Structure

```
FRONTEND/
├── package.json             # Dependencies
├── vite.config.js           # Vite build configuration
├── tailwind.config.ts       # Tailwind CSS customization
├── postcss.config.js        # PostCSS plugins
├── components.json          # Shadcn/ui component registry
├── .env                     # Environment variables
│
├── public/                  # Static assets
│   ├── robots.txt
│   ├── _redirects          # Vercel deployment redirects
│   └── animations/         # Lottie animation JSON files
│
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # Main application component & router
    ├── App.css             # Global styles
    ├── index.css           # Base styles
    │
    ├── api.js              # API client configuration
    │
    ├── context/            # React Context for state management
    │   ├── AuthContext.jsx     # User authentication state
    │   ├── CartContext.jsx     # Shopping cart state
    │   ├── BlogContext.jsx     # Blog posts state
    │   ├── ThemeContext.jsx    # Dark/light theme state
    │   ├── AddressContext.jsx  # User addresses state
    │   └── FavoritesContext.jsx # Favorite items state
    │
    ├── lib/
    │   ├── api.js              # Axios API instance
    │   ├── auth.js             # Auth token utilities
    │   ├── gemini.js           # AI chatbot integration
    │   ├── utils.js            # Helper functions
    │   └── adminApiMock.js     # Mock API for admin features
    │
    ├── hooks/
    │   ├── use-mobile.tsx      # Mobile detection hook
    │   └── use-toast.ts        # Toast notification hook
    │
    ├── pages/              # Page components (routes)
    │   ├── Home.jsx            # Landing page
    │   ├── Login.jsx           # User login
    │   ├── Register.jsx        # User registration
    │   ├── Dishes.jsx          # Dishes listing
    │   ├── DishDetails.jsx     # Single dish details
    │   ├── Restaurant.jsx      # Restaurant details
    │   ├── Profile.jsx         # User profile
    │   ├── Orders.jsx          # Order history
    │   ├── OrderTracking.jsx   # Track active orders
    │   ├── Blog.jsx            # Blog listing
    │   ├── BlogPost.jsx        # Single blog post
    │   ├── BlogPost_new.jsx    # New blog post page
    │   ├── CreatePost.jsx      # Create blog post
    │   ├── Contact.jsx         # Contact page
    │   ├── NotFound.jsx        # 404 page
    │   └── admin/
    │       ├── Dashboard.jsx   # Admin dashboard
    │       ├── RestaurantsManage.jsx # Manage restaurants
    │       └── DishesManage.jsx     # Manage dishes
    │
    ├── components/         # Reusable components
    │   ├── Navbar.jsx          # Navigation header
    │   ├── CartSidebar.jsx     # Shopping cart sidebar
    │   ├── CartButton.jsx      # Cart button component
    │   ├── Chatbot.jsx         # AI chatbot component
    │   ├── ProtectedRoute.jsx  # Route protection for users
    │   ├── AdminRoute.jsx      # Route protection for admins
    │   ├── address/            # Address-related components
    │   ├── admin/              # Admin-specific components
    │   ├── blog/               # Blog-related components
    │   ├── cart/               # Cart-related components
    │   ├── dish/               # Dish-related components
    │   ├── order/              # Order-related components
    │   ├── restaurant/         # Restaurant-related components
    │   ├── navigation/         # Navigation components
    │   ├── ui/                 # Shadcn/ui components
    │   ├── layouts/            # Layout wrappers
    │   └── examples/           # Example components
    │
    └── assets/
        └── animations/        # Custom animation files
```

---

## 🗄️ Database Schema

### Data Models Overview

#### **User Model**
```javascript
{
  name: String (required),
  email: String (unique, required),
  password: String (hashed, required, minlength: 6),
  phone: String (optional),
  bio: String (max 500 chars),
  location: String,
  avatar: String (image URL),
  role: Enum['user', 'admin'] (default: 'user'),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

#### **Restaurant Model**
```javascript
{
  name: String (required),
  cuisine: String (required),
  image: String (required, URL),
  priceLevel: Enum['$', '$$', '$$$', '$$$$'] (default: '$$'),
  deliveryTime: String (required),
  address: String (required),
  description: String (required),
  rating: Number (0-5, default: 4.5),
  featured: Boolean (default: false),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

#### **Dish Model**
```javascript
{
  name: String (required),
  description: String (required),
  price: Number (required),
  image: String (required, URL),
  category: Enum['Main Course', 'Appetizer', 'Dessert', 'Beverage', 'Side'],
  restaurant: ObjectId (ref: Restaurant, required),
  restaurantId: ObjectId (alias field),
  featured: Boolean (default: false),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

#### **Order Model**
```javascript
{
  user: ObjectId (ref: User, required),
  orderItems: [
    {
      dish: ObjectId (ref: Dish),
      name: String,
      price: Number,
      quantity: Number (min: 1),
      image: String
    }
  ],
  shippingAddress: {
    address: String (required),
    city: String (required),
    postalCode: String (required),
    country: String (required)
  },
  paymentMethod: String (default: 'Razorpay'),
  paymentResult: {
    id: String,
    status: String,
    update_time: Date,
    email_address: String
  },
  taxPrice: Number (default: 0),
  shippingPrice: Number (default: 0),
  totalPrice: Number (required),
  isPaid: Boolean (default: false),
  paidAt: Date,
  orderStatus: Enum['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'] (default: 'pending'),
  deliveryPartner: {
    id: String,
    name: String,
    phone: String
  },
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

#### **Address Model**
```javascript
{
  user: ObjectId (ref: User, required),
  label: String (e.g., 'Home', 'Work'),
  address: String (required),
  city: String (required),
  postalCode: String,
  country: String,
  isDefault: Boolean (default: false),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

#### **Favorite Model**
```javascript
{
  user: ObjectId (ref: User, required),
  dish: ObjectId (ref: Dish),
  restaurant: ObjectId (ref: Restaurant),
  createdAt: Date (auto)
}
```

#### **BlogPost Model**
```javascript
{
  title: String (required),
  content: String (required),
  author: ObjectId (ref: User),
  image: String (URL),
  comments: [ObjectId] (ref: Comment),
  likes: Number (default: 0),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

#### **Image Model**
```javascript
{
  user: ObjectId (ref: User),
  filename: String (required),
  originalName: String,
  mimetype: String,
  size: Number,
  path: String (file system path),
  url: String (web accessible URL),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

---

## 🔌 API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/register` | Register new user | No |
| `POST` | `/login` | User login, get JWT | No |
| `GET` | `/validate-token` | Verify JWT validity | Yes |

### Restaurants (`/api/restaurants`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get all restaurants |
| `GET` | `/:id` | Get restaurant by ID |
| `POST` | `/` | Create restaurant (admin) |
| `PUT` | `/:id` | Update restaurant (admin) |
| `DELETE` | `/:id` | Delete restaurant (admin) |

### Dishes (`/api/dishes`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get all dishes |
| `GET` | `/:id` | Get dish by ID |
| `GET` | `/restaurant/:restaurantId` | Get dishes by restaurant |
| `POST` | `/` | Create dish (admin) |
| `PUT` | `/:id` | Update dish (admin) |
| `DELETE` | `/:id` | Delete dish (admin) |

### Orders (`/api/orders`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get user's orders |
| `GET` | `/:id` | Get order by ID |
| `POST` | `/` | Create new order |
| `PUT` | `/:id` | Update order status |
| `PUT` | `/:id/cancel` | Cancel order |

### Addresses (`/api/addresses`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get user's addresses |
| `POST` | `/` | Add new address |
| `PUT` | `/:id` | Update address |
| `DELETE` | `/:id` | Delete address |

### Favorites (`/api/favorites`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get user's favorites |
| `POST` | `/` | Add to favorites |
| `DELETE` | `/:id` | Remove from favorites |

### Blog (`/api/blog`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get all blog posts |
| `GET` | `/:id` | Get blog post by ID |
| `POST` | `/` | Create blog post |
| `PUT` | `/:id` | Update blog post |
| `DELETE` | `/:id` | Delete blog post |
| `POST` | `/:id/comments` | Add comment |

### Images (`/api/images`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/upload` | Upload single image |
| `POST` | `/upload-multiple` | Upload multiple images |
| `GET` | `/my-images` | Get user's uploaded images |
| `DELETE` | `/:id` | Delete image |

---

## 🔐 Authentication & Security

### JWT Implementation
- **Token Format:** Bearer token in Authorization header
- **Secret Key:** Stored in `process.env.JWT_SECRET`
- **Expiration:** 7 days
- **Payload:** `{ id: userId, role: userRole }`

### Password Security
- **Algorithm:** bcryptjs with salt rounds = 10
- **Minimum Length:** 6 characters
- **Storage:** Hashed in database, excluded from queries by default

### Middleware Chain
1. **CORS Middleware** - Allows specific origins (localhost, Vercel, production)
2. **Request Logging** - Morgan middleware logs all requests
3. **Body Parser** - Express JSON and URL-encoded middleware
4. **Auth Middleware** - JWT validation for protected routes
5. **Error Handling** - Centralized error middleware

### Role-Based Access Control
- **Roles:** `user`, `admin`
- **Admin Protection:** AdminRoute component checks `isAdmin` flag
- **User Protection:** ProtectedRoute component checks authentication

---

## 🚀 Deployment Configuration

### Frontend Deployment
- **Platform:** Vercel
- **Build Command:** `vite build`
- **Output:** `dist/` folder
- **Preview URLs:** Multiple Vercel preview URLs allowed in CORS
- **Environment:** `.env` file with `VITE_API_URL`

### Backend Deployment
- **Platform:** Render (onrender.com)
- **URL:** `https://eatsy-v4-backend.onrender.com`
- **Cold Start:** Increased timeout to 8 seconds
- **Environment Variables:** `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`

### Database
- **Service:** MongoDB Atlas (cloud)
- **Connection String:** From `MONGO_URI` env var
- **Access:** Connected via Mongoose

### Frontend-Backend Communication
**Development:** `http://localhost:5000/api`  
**Production:** `https://eatsy-v4-backend.onrender.com/api`

---

## 🎯 Key Features Implementation

### 1. **Shopping Cart System**
- **State Management:** React Context (CartContext.jsx)
- **Storage:** LocalStorage for persistence
- **Functionality:** Add, remove, update quantities
- **UI:** CartSidebar component with side drawer

### 2. **Order Management**
- **Creation:** POST to `/api/orders` with items and address
- **Tracking:** Real-time order status updates
- **Payment:** Razorpay integration support
- **Statuses:** pending → confirmed → preparing → out_for_delivery → delivered

### 3. **Image Upload System**
- **Middleware:** Multer for file handling
- **Processing:** Sharp for image optimization
- **Storage:** Local file system (`/uploads` directory)
- **Access:** Static file serving via Express
- **Database:** Image metadata stored in MongoDB

### 4. **Blog System**
- **CRUD Operations:** Full content management
- **Comments:** Comment functionality on posts
- **Authors:** User attribution for posts
- **Likes:** Like counter for engagement

### 5. **Search & Filter**
- **Frontend:** Component-level filtering
- **Backend:** Query parameters in API endpoints
- **Categories:** Dish categories, restaurant cuisines

### 6. **AI Chatbot**
- **Service:** Google Generative AI (Gemini)
- **Integration:** Chatbot.jsx component
- **API Key:** Via `VITE_GEMINI_API_KEY`
- **Purpose:** Customer support automation

---

## 📦 Dependencies Summary

### Backend Dependencies (12 packages)
- **Core:** express, dotenv
- **Database:** mongoose
- **Security:** bcryptjs, jsonwebtoken
- **Files:** multer, sharp
- **Utils:** cors, morgan, express-async-handler
- **Dev:** nodemon

### Frontend Dependencies (50+ packages)
- **Core:** react, react-dom, vite
- **UI:** @radix-ui (30 components), shadcn/ui
- **Forms:** react-hook-form, @hookform/resolvers
- **HTTP:** axios, @tanstack/react-query
- **Styling:** tailwind-css, class-variance-authority, clsx
- **Animation:** framer-motion, lottie-react
- **Utilities:** lucide-react, date-fns, dompurify
- **Theme:** next-themes
- **AI:** @google/generative-ai
- **Charts:** react-apexcharts
- **Forms:** zod (validation)

---

## 🔄 Development Workflow

### Setup Instructions
```bash
# Install dependencies
npm install (or bun install)

# Backend
cd BACKEND
npm run dev          # Start with nodemon
npm run seed        # Seed database

# Frontend
cd FRONTEND
npm run dev         # Start Vite dev server

# Production
npm run build       # Build for production
npm run preview     # Preview build
```

### Environment Variables

**Frontend (.env):**
```
VITE_API_URL=http://localhost:5000/api
VITE_NODE_ENV=production
VITE_GEMINI_API_KEY=your_key
```

**Backend (.env - required):**
```
MONGO_URI=mongodb://...
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:3000
FRONTEND_URL_LOCAL=http://localhost:5173
NODE_ENV=development
```

---

## 🎨 Frontend Architecture

### Component Hierarchy
```
App
├── AuthProvider
├── CartProvider
├── BlogProvider
├── ThemeProvider
├── AddressProvider
├── FavoritesProvider
└── Router
    ├── MainLayout (public routes)
    │   ├── Navbar
    │   ├── Page Component
    │   └── Footer
    ├── ProtectedRoute (user routes)
    ├── AdminLayout (admin routes)
    │   ├── AdminNavbar
    │   ├── AdminPage
    │   └── Sidebar
    └── NotFound
```

### State Management
- **Auth:** User login, role, token
- **Cart:** Items, quantities, totals
- **Blog:** Posts, comments
- **Theme:** Dark/light mode
- **Addresses:** Saved addresses
- **Favorites:** Bookmarked items

### Styling Approach
- **Framework:** Tailwind CSS (utility-first)
- **Components:** Shadcn/ui with Radix UI primitives
- **Customization:** `tailwind.config.ts`
- **Dark Mode:** Theme context switching

---

## 📊 Performance Considerations

### Frontend
- **Vite Build:** Fast ES module-based bundling
- **Code Splitting:** Automatic route-based code splitting
- **Query Caching:** React Query with TanStack
- **Image Optimization:** Sharp processing on backend
- **Lazy Loading:** Component-level code splitting

### Backend
- **Connection Pooling:** Mongoose default
- **Request Logging:** Morgan middleware
- **Async Operations:** Express-async-handler
- **Error Handling:** Centralized error middleware
- **Static Files:** Express static file serving

---

## 🐛 Current Issues & Observations

### Potential Improvements
1. **Environment Variables:** Backend env file not committed (security)
2. **Testing:** No test files present in project
3. **API Documentation:** No Swagger/OpenAPI documentation
4. **Validation:** Limited input validation on backend
5. **Rate Limiting:** No rate limiting on API endpoints
6. **Logging:** Limited structured logging
7. **Database Indexing:** No indexes defined in models

### Notes on Setup
- Image upload system configured and ready
- MongoDB seeding scripts available
- Admin user creation automated
- Two frontend environments configured (local & production)

---

## 📚 Resources & Tools

- **Git Repository:** https://github.com/NakulGupta2004/EATSY_V4
- **Backend Hosting:** Render.com
- **Frontend Hosting:** Vercel
- **Database:** MongoDB Atlas
- **AI Service:** Google Generative AI (Gemini)
- **Package Manager:** Bun (faster alternative to npm)

---

## 🎓 Project Maturity Level

**Stage:** MVP (Minimum Viable Product) with polished UI  
**Status:** Actively developed  
**Complexity:** Medium - Full-stack application with multiple features  
**Scalability:** Good foundation for feature additions

---

*Last Updated: November 15, 2025*
