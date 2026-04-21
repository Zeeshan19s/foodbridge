# 🌱 FoodBridge — Smart Food Rescue Platform

FoodBridge connects **food donors** (restaurants, hotels, households) with **NGOs** and **volunteers** to move surplus food quickly from source to communities that need it most.

---

## ✨ Features

| Role | Capabilities |
|---|---|
| **Donor** | Create food listings, upload photos, approve/decline NGO requests, track deliveries |
| **NGO** | Browse & request available food, monitor request status, track assigned deliveries |
| **Volunteer** | View active delivery assignments, update delivery milestones in real time |
| **Admin** | Full platform oversight — manage users, listings, deliveries, and view global stats |

**Platform highlights:**
- Real-time delivery tracking with visual step indicator
- Role-based dashboards with live stats
- JWT-based authentication with httpOnly cookies
- Toast notifications throughout
- Responsive, mobile-friendly design
- Demo seed data for all four roles

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+
- A MongoDB database (free tier at [mongodb.com/cloud](https://cloud.mongodb.com))

### 2. Clone & Install

```bash
git clone <your-repo-url>
cd foodbridge
npm install
```

### 3. Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and set:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/foodbridge?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_key_min_32_chars
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Seed Demo Data

Visit **[http://localhost:3000/api/seed](http://localhost:3000/api/seed)** once in your browser (or via curl) to populate the database with demo users, food listings, requests, and deliveries.

---

## 🔑 Demo Accounts

After seeding, use these credentials on the **Sign In** page (or click the one-tap quick-fill buttons):

| Role | Email | Password |
|---|---|---|
| Donor | `donor@foodbridge.com` | `password123` |
| NGO | `ngo@foodbridge.com` | `password123` |
| Volunteer | `volunteer@foodbridge.com` | `password123` |
| Admin | `admin@foodbridge.com` | `password123` |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/          # register, login, logout, me
│   │   ├── food/          # list + CRUD for food listings
│   │   ├── requests/      # NGO food requests
│   │   ├── deliveries/    # delivery tracking & status updates
│   │   ├── notifications/ # in-app notifications
│   │   ├── users/         # admin user management
│   │   ├── stats/         # public + role-based stats
│   │   ├── upload/        # local image upload
│   │   └── seed/          # demo data seeder
│   ├── auth/
│   │   ├── login/         # Sign-in page with demo quick-fill
│   │   └── register/      # Registration with role selection
│   ├── browse/            # Browse & request food listings
│   ├── donate/            # Create food listing + image upload
│   ├── tracking/          # Delivery tracker with visual stepper
│   ├── dashboard/
│   │   ├── layout.js      # Sidebar layout (auth-guarded)
│   │   ├── donor/         # Donor dashboard
│   │   ├── ngo/           # NGO dashboard
│   │   ├── volunteer/     # Volunteer dashboard
│   │   ├── admin/         # Admin dashboard
│   │   └── notifications/ # Notification centre
│   ├── globals.css        # Full design system (~1300 lines)
│   ├── layout.js          # Root layout with providers
│   └── page.js            # Landing page
├── components/
│   ├── Navbar.jsx         # Responsive nav with notification badge
│   ├── Footer.jsx
│   └── Providers.jsx      # AuthProvider + ToastProvider wrapper
├── context/
│   ├── AuthContext.js     # Global auth state + login/logout/register
│   └── ToastContext.js    # Global toast notifications
├── lib/
│   ├── mongodb.js         # Mongoose connection singleton
│   └── auth.js            # JWT sign/verify helpers
└── models/
    ├── User.js
    ├── FoodListing.js
    ├── FoodRequest.js
    ├── Delivery.js
    └── Notification.js
```

---

## 🗺️ Page Reference

| URL | Description | Access |
|---|---|---|
| `/` | Landing page with live stats | Public |
| `/browse` | Browse & search food listings | Public (request requires NGO login) |
| `/donate` | Create a new food listing | Donor / Admin |
| `/tracking` | Track delivery by ID | Public |
| `/auth/login` | Sign in | Unauthenticated |
| `/auth/register` | Create account | Unauthenticated |
| `/dashboard/donor` | Donor dashboard | Donor |
| `/dashboard/ngo` | NGO dashboard | NGO |
| `/dashboard/volunteer` | Volunteer dashboard | Volunteer |
| `/dashboard/admin` | Admin dashboard | Admin |
| `/dashboard/notifications` | Notifications | Authenticated |

---

## 🔌 API Reference

### Auth
```
POST /api/auth/register   — Create account
POST /api/auth/login      — Sign in (sets httpOnly cookie)
POST /api/auth/logout     — Clear session
GET  /api/auth/me         — Get current user
```

### Food Listings
```
GET  /api/food            — List (query: status, category, search, donor, limit)
POST /api/food            — Create listing (donor/admin)
GET  /api/food/[id]       — Get single listing
PUT  /api/food/[id]       — Update listing
DELETE /api/food/[id]     — Delete listing
```

### Requests
```
GET  /api/requests        — List requests (filtered by role)
POST /api/requests        — Create request (NGO)
GET  /api/requests/[id]   — Get single request
PUT  /api/requests/[id]   — Accept / decline (donor/admin)
```

### Deliveries
```
GET  /api/deliveries      — List deliveries (filtered by role)
GET  /api/deliveries/[id] — Get by deliveryId or _id
PUT  /api/deliveries/[id] — Update status + add timeline entry
```

### Other
```
GET  /api/stats           — Public + role-specific stats
GET  /api/notifications   — List notifications
PUT  /api/notifications   — Mark all read
PUT  /api/notifications/[id] — Mark one read
GET  /api/users           — List users (admin)
PUT  /api/users/[id]      — Update user (admin)
DELETE /api/users/[id]    — Delete user (admin)
POST /api/upload          — Upload image (saves to /public/uploads/)
GET  /api/seed            — Seed demo data
```

---

## 🏗️ Deployment

### Vercel (recommended)

1. Push to GitHub
2. Import to [vercel.com](https://vercel.com)
3. Add environment variables in the Vercel dashboard:
   - `MONGODB_URI`
   - `JWT_SECRET`
4. Deploy

> **Note:** The `/api/upload` route saves files to `/public/uploads/` which is ephemeral on Vercel. For production, replace with an S3/Cloudinary upload instead.

### Self-hosted

```bash
npm run build
npm start
```

---

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (httpOnly cookies via `jose` / `jsonwebtoken`)
- **Styling:** Custom CSS design system (no Tailwind, no UI library)
- **Fonts:** Geist Sans + Geist Mono (Next.js built-in)

---

## 📝 License

MIT
