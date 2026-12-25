# EstateLuxe — Full-Stack Real Estate Platform

A modern, high-performance real estate discovery, viewing booking, and property management platform built with **React**, **TypeScript**, **Node.js**, **Express**, and **MongoDB / Mongoose**, featuring a **Conversational AI Property Search & Valuation Engine**.

---

## 🌟 Key Features

### 1. 🏡 Comprehensive Property Listings
- Curated luxury residences: **Villas, Penthouses, Modern Apartments, Houses, Condos, Townhouses, and Commercial spaces**.
- High-resolution multi-photo galleries, interior square footage, bedroom/bathroom specs, build year, and verified amenities checklist.
- Filter and toggle between **Buy (For Sale)** and **Rent (Monthly)**.

### 2. 🔍 Real-Time Search & Advanced Filters
- Instant full-text search across locations, cities (Los Angeles, New York, Miami, Austin, Boston, Seattle), descriptions, and titles.
- Min / Max price filters, bedroom filters, property type pills, and dynamic sorting (Newest, Price: Low to High, Price: High to Low, Most Popular).

### 3. 🤖 AI-Powered Property Search & Matchmaker (Standout Module)
- **Natural Language Parsing**: Type queries like *"Modern 4-bedroom villa in Los Angeles with pool under $4M"* or *"Tribeca penthouse with rooftop terrace"*.
- Computes **AI Match Scores** (e.g. `96% Match`) with detailed explanations of why the property fits the buyer's criteria.
- **AI Fair Market Valuation Engine**: Calculates estimated market value, monthly rental yield, price per sq. ft., and metropolitan market trend forecasts.
- **AI Neighborhood Intelligence**: Live indices for Walkability, Transit Access, School Ratings, and Safety Scores.

### 4. 📅 Viewing Tour Booking System
- Schedule private tours directly from any property page or modal.
- Choose between **In-Person Site Visit** or **Live Video Tour**.
- Date picker with available hourly time slots.
- Real-time status lifecycle: `Pending` ➔ `Confirmed` ➔ `Cancelled` ➔ `Completed`.

### 5. 📊 Interactive User & Agent Dashboards
- **Buyer Dashboard**: View upcoming tour appointments, cancel appointments, and manage saved / favorited properties.
- **Agent / Broker Dashboard**: Manage listings, create new listings, edit pricing / specs, upload photos, and approve client tour requests.
- **Profile Management**: Update contact phone number, brokerage agency, professional biography, and profile avatar.

### 6. 🖼️ Multi-Image Upload System
- Built with **Multer** for file handling.
- Supports uploading image files directly from local devices (`.jpg`, `.png`, `.webp`) or pasting remote CDN image URLs.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Router DOM, Axios |
| **Backend** | Node.js, Express.js, TypeScript, Mongoose, JWT, BcryptJS, Multer, CORS |
| **Database** | MongoDB / Mongoose with intelligent fallback in-memory store for instant zero-config startup |
| **AI Module** | Natural Language Intent Parser, Property Matchmaker & Valuation Heuristics |

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- *(Optional)* **MongoDB** running locally on port 27017 or a MongoDB Atlas URI in `backend/.env`. If MongoDB is not running, the platform automatically runs on the **Fast In-Memory Seed Store**, allowing full functionality without any setup!

---

### Installation

1. **Install Root, Backend, and Frontend Dependencies:**
   ```bash
   # From the project root:
   npm run install:all
   ```

   *Or manually:*
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

---

### Running the Application

You can run both Backend and Frontend together or individually:

#### Option A: Run Both Concurrently (Recommended)
```bash
npm run dev
```

#### Option B: Run Individually
- **Backend API Server (Port 5000):**
  ```bash
  cd backend
  npm run dev
  ```
  API Base URL: `http://localhost:5000/api`  
  Health Check: `http://localhost:5000/api/health`

- **Frontend Application (Port 3000):**
  ```bash
  cd frontend
  npm run dev
  ```
  Open your browser at: `http://localhost:3000`

---

## 🔑 Demo Test Accounts (1-Click Login Available)

For instant testing, pre-configured accounts are available on the login page:

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Demo Buyer** | `alex.buyer@example.com` | `Password123!` | Book viewings, favorite homes, leave reviews |
| **Demo Agent** | `sarah.agent@realestate.com` | `Password123!` | List properties, edit/delete listings, confirm client tours |

---

## 📡 API Endpoint Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new buyer or agent
- `POST /api/auth/login` — Sign in with email and password
- `GET  /api/auth/me` — Get current user profile and favorites (Protected)
- `PUT  /api/auth/profile` — Update user profile details (Protected)

### Properties (`/api/properties`)
- `GET    /api/properties` — List properties with search, price, bed, bath, and city filters
- `GET    /api/properties/:id` — Get single property details, increment views, load reviews
- `POST   /api/properties` — Create new property (Agent/Admin)
- `PUT    /api/properties/:id` — Update property (Agent/Admin)
- `DELETE /api/properties/:id` — Remove property (Agent/Admin)
- `POST   /api/properties/:id/favorite` — Toggle wishlist/favorite
- `POST   /api/properties/:id/reviews` — Post user review & rating
- `POST   /api/properties/upload` — Upload property images via Multer

### Bookings (`/api/bookings`)
- `POST /api/bookings` — Schedule an in-person or video viewing
- `GET  /api/bookings/my` — Get user's booked tours
- `GET  /api/bookings/agent` — Get inbound tour requests for agent listings
- `PUT  /api/bookings/:id/status` — Confirm, cancel, or complete a viewing

### AI Services (`/api/ai`)
- `POST /api/ai/smart-search` — Natural language query parser and recommendation ranker
- `POST /api/ai/valuation` — Compute fair market value & rental yield projection
- `GET  /api/ai/neighborhood` — Retrieve live urban indices (Walkability, transit, schools)
