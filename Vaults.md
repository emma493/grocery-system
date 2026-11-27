# Grocery System - Vaults

## 📋 Project Overview
Grocery Management System built with React 19 + Vite 7 + TypeScript + Tailwind CSS.
Uses Dexie IndexedDB for local-first data persistence.

## 🏗️ Tech Stack
- **React 19** + **Vite 7** + **TypeScript**
- **Dexie 4** for IndexedDB database
- **React Router DOM 7** for routing
- **Tailwind CSS 3** with custom design tokens
- **Lucide React** for icons
- **Recharts** for charts
- **Sonner** for notifications
- **Vite 7** (note: V8's rolldown native bindings fail on Cloudflare Pages CI)

## 🔐 3 Test Accounts (Auto-Seeded)
| Role | Email | Password | Capabilities |
|------|-------|----------|-------------|
| **Admin** | `admin@grocery.com` | `Admin123` | Full access, can create Managers |
| **Manager** | `manager@grocery.com` | `Manager123` | Manage company data, cannot create other Managers |
| **Worker** | `worker@grocery.com` | `Worker123` | Make sales, view basic pages |

## 📁 Key File Structure
```
src/
├── pages/           # 14 page components
├── components/      # Charts, layout, UI components
├── hooks/           # useAuth.tsx, useCart.tsx
├── db/              # database.ts + schema + seedDatabase()
├── types/           # TypeScript type definitions
```

## ✅ Currently Working
- All 14 pages render correctly
- Login/logout with sessionStorage
- Products catalog (search, add, edit, delete)
- POS system (cart, checkout, stock deduction)
- Orders management
- Receipt printing
- Customers CRUD
- Analytics charts (revenue trend + bar chart)
- Settings (promo %, tax %)
- Image audit (image flags)
- Low stock detection (≤ 5 units)
- Data persists in browser IndexedDB

## ⚠️ Known Issues (Resolved)
- **Blank page errors**: Fixed - simplified App.tsx, removed conditional hook calls
- **`useAuth must be used within AuthProvider`**: Fixed - App no longer calls useAuth()
- **`React has detected a change in the order of Hooks`**: Fixed - consistent hook order
- **`requireAuth is not defined`**: Fixed - requireAuth function removed
- **Hook order violations**: Fixed - useAuth only inside AuthProvider

## 🔧 Architecture Decisions
- **Auth managed inside AuthProvider** - App component never calls useAuth()
- **Routes always consistent** - satisfies React's Rules of Hooks
- **Mock data locally** - runs in browser IndexedDB only
- **No Workers API** - Cloudflare Workers + Turso connection deferred
- **Port 5173** - configured in vite.config.ts

## 📝 Quick Start
```bash
# 1. Install
npm install

# 2. Start dev server
npm run dev

# 3. Open http://localhost:5173/

# 3. Login with:
#    Admin: admin@grocery.com / Admin123
#    Manager: manager@grocery.com / Manager123
#    Worker: worker@grocery.com / Worker123
```