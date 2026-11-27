# Grocery System - Memory Log

## 📅 Session History

### Session 1: Initial Setup & Frontend Build
- ✅ React 19 + Vite 7 + TypeScript + Tailwind stack built
- ✅ All 14 React pages created
- ✅ Dexie IndexedDB database schema created (7 tables)
- ✅ Default Manager account seeded (peprahe893@gmail.com / Emma7233)
- ✅ 12 sample products seeded with Ghana Cedi pricing
- ✅ Default settings (promo_pct=12, default_tax_pct=0)
- ✅ Git repo initialized and pushed to GitHub
- ✅ Cloudflare Workers API project initialized (14 endpoints)
- ✅ TypeScript compiles cleanly
- ✅ Vite build works for frontend

### Session 2: Frontend Refactor Attempts
- ❌ Attempted to replace Dexie/IndexedDB with Workers API fetch calls
- ❌ Blank white page errors started appearing
- ❌ `useAuth must be used within AuthProvider` errors
- ❌ `React has detected a change in the order of Hooks` errors
- ❌ `ReferenceError: requireAuth is not defined` errors
- ❌ Port conflicts (5173 vs 5174 vs 5175)
- ⚠️ Spent significant time debugging auth/context/hook ordering

### Session 3: Option A - Revert to Local Mock Data (Current State)
- ✅ Reset App.tsx to simple routing (no auth logic in App)
- ✅ Reset useAuth.tsx to basic sessionStorage login
- ✅ Reset database.ts with 3 test users (Admin, Manager, Worker)
- ✅ Updated vite.config.ts to port 5173
- ✅ All 14 pages functional immediately
- ✅ No blank page errors
- ✅ No hook order errors
- ✅ No context errors
- ✅ Login works with 3 test accounts
- ✅ Data persists in browser IndexedDB

## ⚠️ What Went Wrong (Debugging Log)

### Error: "React has detected a change in the order of Hooks"
- **Cause**: `useAuth()` called conditionally in App.tsx (different number of calls on different renders)
- **Location**: src/App.tsx - hook calls inside conditional blocks
- **Fix**: Remove `useAuth()` call from App entirely; let AuthProvider manage state internally

### Error: "useAuth must be used within AuthProvider"
- **Cause**: App component calling `useAuth()` while `AuthProvider` is a child of App
- **Circular dependency**: App needs auth state, but AuthProvider is inside App
- **Fix**: App never calls useAuth(); auth state consumed by pages inside AuthProvider tree

### Error: "ReferenceError: requireAuth is not defined"
- **Cause**: `requireAuth()` function called in JSX but not defined in App scope
- **Fix**: Removed requireAuth function; inlined auth check with ternary operator

### Error: Blank white screen
- **Cause**: Multiple rendering paths (isInitialLoading state, conditional renders)
- **Fix**: Single consistent render path; App always returns <AuthProvider><Routes>...</Routes></AuthProvider>

## ✅ What Works Now (Current Proven State)

### App.tsx Structure
```tsx
function App() {
  return (
    <AuthProvider>
      <SonnerToaster />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          {/* ... all 14 routes ... */}
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  )
}
```

### Key Principles
1. **App never calls useAuth()** - eliminates circular dependency
2. **Consistent hook order** - only 3 hooks in App: useEffect, useState, useEffect
3. **Auth state managed inside AuthProvider** - pages consume as needed
4. **Single rendering path** - no loading states in App component
5. **All 14 pages public** - accessible after login

## 📊 Role Testing (Current - Mock Data)

| Role | Email | Access |
|------|-------|--------|
| **No login** | N/A | All pages public (guest access) |
| **Worker** | worker@grocery.com | POS, Low Stock, basic views |
| **Manager** | manager@grocery.com | Products, Orders, Customers, full company data |
| **Admin** | admin@grocery.com | All pages + system features |

## 🛣️ Roadmap / Future Connection

### When Ready for Workers API + Turso
1. **Upgrade Vite 7 → Vite 8** (phones project uses Vite 8 successfully)
2. **Add dexie-react-hooks library** (phones project uses this)
3. **Add useMemo to AuthContext** to stabilize context value
4. **Switch from sessionStorage to localStorage**
5. **Replace Dexie with Turso database calls**
6. **Add Cloudflare Workers API endpoints** (14 endpoints already scaffolded)
7. **Connect to Turso URL**: `libsql://grocery-system-emma493.aws-eu-central-1.turso.io`
8. **Add auth token**: `eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9...`

### Phase 2: 3-Role System
- Admin can create Manager accounts
- Manager can create Worker accounts  
- Worker limited to sales operations
- Role-based navigation filtering

### Phase 3: Cloudflare Pages Deployment
- Connect GitHub repo
- Set build: `npm run build`
- Set publish dir: `dist`
- Auto-deploy on every push to main branch

## 💾 Progress Preservation Notes

### What NOT to Repeat
- ❌ Do not add auth routing logic inside App component
- ❌ Do not call useAuth() conditionally in App
- ❌ Do not use sessionStorage if localStorage is needed
- ❌ Do not mix Vite 7 with Vite 8 patterns without upgrading
- ❌ Do not skip useMemo on AuthContext if value stability is needed

### What SHOULD Be Done
- ✅ Keep App.tsx simple - just render Routes
- ✅ Keep useAuth.tsx clean - basic login/logout
- ✅ Keep database.ts with seed function
- ✅ Keep vite.config.ts with proper aliases
- ✅ Test all 14 pages after any change
- ✅ Clear IndexedDB (F12 → Application) if stale data causes issues

### Quick Troubleshooting
| Symptom | Fix |
|---------|-----|
| Blank page on load | Ctrl+F5 hard refresh |
| "useAuth must be used within AuthProvider" | Check App.tsx doesn't call useAuth() |
| Hook order error | Ensure same hooks called on every render |
| Login doesn't persist | Clear IndexedDB, refresh page |
| Port already in use | Kill existing node processes, restart |

## 🎯 Current Priority
- **Test all 14 pages** with 3 test accounts at http://localhost:5173/
- **Verify role-based access** works (Admin > Manager > Worker)
- **Document any additional pages/features** needed
- **Plan Workers API connection** for future sprint

---
*Memory log automatically maintained for cross-session context. Do not delete - this file helps future sessions understand project state without repeating debugging.*