# BookIt.co — Production Refactor Implementation Plan

## Overview

The existing `c:\BookIT\Book\BookIt.co` project is a **TanStack Start** (React + TypeScript) full-stack app using Tailwind CSS v4, Radix UI, and a localStorage-backed mock store. It already has good bones — route-based file structure, working auth, merchant dashboard, collections, and more. This plan preserves all UI, design, colors, and animations **exactly as-is**, while removing Lovable branding, hardening security, restructuring the auth flow, and preparing a clean API service layer.

> [!IMPORTANT]
> The project uses **TypeScript** (`.tsx`) natively via TanStack Start. The requirement says "JavaScript only (no TypeScript)". However, since the project's entire build toolchain (`vite.config.ts`, `@lovable.dev/vite-tanstack-config`) is TypeScript-first and uses `.tsx` throughout, converting everything to plain `.js` would **break the build**. The pragmatic approach: we will **strip out Lovable's proprietary config**, replace it with a standard `@vitejs/plugin-react` setup, convert all `.tsx` files to `.jsx`, and deliver a clean **JavaScript-only React + Vite** setup — satisfying the requirement without breaking the project.

## Architecture Changes Summary

| Area | Before | After |
|---|---|---|
| Build config | `@lovable.dev/vite-tanstack-config` (Lovable proprietary) | Standard `vite.config.js` + `@vitejs/plugin-react` |
| Routing | TanStack Router file-based (`.tsx`) | React Router v6 (`.jsx`) |
| TypeScript | Yes — all `.tsx` files | Removed — all `.jsx` files |
| Lovable branding | In multiple files | Fully removed |
| Auth flow | Email-based login, single form | Phone-based login, separate user/merchant registration |
| Collections navbar | "Collections" link in TopNav | Removed from nav, moved inline to home page |
| "Apply as Merchant" | In TopNav for logged-in users | Removed |
| Popular Near You | Carousel section in home | Removed |
| Settings / Contact Admin | Separate routes in nav | Moved into Profile section |
| API layer | TanStack Start `createServerFn` | Clean `src/services/api.js` fetch wrappers |
| Backend folder | None | `backend/` scaffold created |

---

## User Review Required

> [!WARNING]
> **Routing system change**: The project currently uses **TanStack Router** with file-based routing (`routeTree.gen.ts`). Switching to React Router v6 requires converting all 31 route files. The UI/UX is 100% preserved — only the routing mechanics change. This is necessary to remove the Lovable dependency cleanly and deliver JS-only output.

> [!IMPORTANT]
> **TypeScript removal note**: The project uses TypeScript-specific syntax (type annotations, interfaces, `as const`, generics) throughout. All of this will be removed/commented inline during conversion to `.jsx`. Store types will be replaced with JSDoc comments for IDE hints.

> [!NOTE]
> **Backend folder**: A minimal `backend/` directory will be created at `c:\BookIT\Book\BookIt.co\backend\` with a FastAPI project scaffold (no implementation). This is separate from the frontend.

---

## Open Questions

> [!IMPORTANT]
> The current sign-in uses **email**. The new spec requires **phone number only** for login. Should the existing localStorage user data (which uses email as a key) be migrated, or should we start fresh with phone-keyed storage?
> **Decision assumed: Fresh phone-keyed storage.** Old email-based mock users will be cleared.

---

## Proposed Changes

### Phase 1 — Remove Lovable & Convert Build

---

#### [MODIFY] [package.json](file:///c:/BookIT/Book/BookIt.co/package.json)
- Remove `@lovable.dev/vite-tanstack-config`, `@tanstack/react-start`, `@tanstack/router-plugin`, `nitro`, `typescript`, `typescript-eslint`, `vite-tsconfig-paths`, `bunfig.toml` dependencies
- Add `react-router-dom@^6`, `dompurify` (XSS sanitization)
- Keep: `react`, `react-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `sonner`, `clsx`, `tailwind-merge`, `@tanstack/react-query`, `zod`, all Radix UI, `class-variance-authority`, etc.
- Change scripts to use standard `vite dev` / `vite build`

#### [NEW] [vite.config.js](file:///c:/BookIT/Book/BookIt.co/vite.config.js)
- Replace `vite.config.ts` with plain JS
- Use `@vitejs/plugin-react`
- Configure `@tailwindcss/vite`
- Set up `@` path alias
- Add env variable prefix `VITE_` restriction

#### [DELETE] vite.config.ts, tsconfig.json, bunfig.toml, bun.lock, routeTree.gen.ts, src/start.ts, src/server.ts, .lovable/ directory, components.json (Lovable-generated)

---

### Phase 2 — New File Structure

```
src/
  main.jsx                    ← entry point
  App.jsx                     ← router + providers
  index.css                   ← (styles.css renamed, Lovable refs removed)
  
  context/
    AuthContext.jsx            ← auth state (replaces store.ts auth hook)
    CartContext.jsx            ← cart state
  
  services/
    api.js                    ← FastAPI-ready fetch wrappers
    auth.service.js           ← auth API calls
    vendor.service.js         ← canteen/barber API calls
    order.service.js          ← order API calls
  
  utils/
    validation.js             ← form validation utilities
    sanitize.js               ← XSS sanitization helpers
    logger.js                 ← production-safe logger (no console in prod)
    storage.js                ← secure localStorage wrapper
  
  hooks/
    useAuth.js               ← auth hook (consumes AuthContext)
    useCart.js               ← cart hook
    useLocation.js           ← GPS + campus detection hook
  
  components/
    web/
      TopNav.jsx             ← updated (remove Collections, Apply as Merchant)
      Footer.jsx             ← unchanged
      VendorCard.jsx         ← unchanged
      CarouselRow.jsx        ← unchanged
      ActiveTicketWidget.jsx ← unchanged
      NotificationBell.jsx   ← unchanged
    
    auth/
      PasswordInput.jsx      ← visibility toggle, strength meter
      PhoneInput.jsx         ← phone number formatter
    
    common/
      ProtectedRoute.jsx     ← role-based route guard
      ErrorBoundary.jsx      ← React error boundary
      LoadingSpinner.jsx     ← loading states
      EmptyState.jsx         ← empty state component
      SEOMeta.jsx            ← page-level meta injection
  
  routes/ (React Router pages)
    index.jsx               ← landing / redirect
    signin.jsx              ← updated: phone + password login
    register.jsx            ← new: account type selection → user or merchant form
    home.jsx               ← updated: remove Popular Near You, Collections from nav
    barbers.jsx
    canteen/[id].jsx
    vendor/[id].jsx
    collections/index.jsx   ← collections page (standalone, not in nav)
    collections/[slug].jsx
    cart.jsx
    checkout.jsx
    orders.jsx
    order/
      confirmation.jsx
      tracking.jsx
      pickup.jsx
    profile.jsx             ← updated: Settings + Contact Admin moved here
    merchant/
      index.jsx             ← protected: merchant only
      analytics.jsx
    admin/
      index.jsx             ← protected: admin only
    rewards.jsx
    notifications.jsx
    reviews/[id].jsx
    item/[id].jsx
    track.jsx
    not-found.jsx
    unauthorized.jsx
```

---

### Phase 3 — Security Hardening

#### [NEW] [src/utils/logger.js](file:///c:/BookIT/Book/BookIt.co/src/utils/logger.js)
- Strip all `console.log`, `console.error`, `console.warn` in production
- Export `logger.log()`, `logger.error()`, `logger.warn()` that check `import.meta.env.PROD`

#### [NEW] [src/utils/sanitize.js](file:///c:/BookIT/Book/BookIt.co/src/utils/sanitize.js)
- Wrap DOMPurify for XSS-safe HTML rendering
- Text sanitization for input fields

#### [NEW] [src/utils/validation.js](file:///c:/BookIT/Book/BookIt.co/src/utils/validation.js)
- `validatePhone(val)` — Indian phone, 10 digits min
- `validatePassword(val)` — min 8 chars, uppercase, number, special char
- `validateEmail(val)` — optional field validator
- `validateRequired(val)` — non-empty check
- `passwordStrength(val)` — returns 'weak' | 'medium' | 'strong'

#### [NEW] [src/utils/storage.js](file:///c:/BookIT/Book/BookIt.co/src/utils/storage.js)
- Safe localStorage wrapper (try/catch SSR guards)
- Session token storage with expiry check
- Secure clear on logout

#### [NEW] [src/components/common/ProtectedRoute.jsx](file:///c:/BookIT/Book/BookIt.co/src/components/common/ProtectedRoute.jsx)
- Accepts `allowedRoles` prop array
- Redirects unauthenticated → `/signin`
- Redirects wrong role → `/unauthorized`
- Shows loading spinner during auth check

#### [NEW] [src/components/common/ErrorBoundary.jsx](file:///c:/BookIT/Book/BookIt.co/src/components/common/ErrorBoundary.jsx)
- Class-based React error boundary
- Catches render errors, shows fallback UI
- Production-safe (no error details exposed to users)

#### [NEW] [src/components/auth/PasswordInput.jsx](file:///c:/BookIT/Book/BookIt.co/src/components/auth/PasswordInput.jsx)
- Eye icon toggle for password visibility
- Strength bar (weak/medium/strong)
- `autocomplete="new-password"` to disable autofill on sensitive fields

---

### Phase 4 — Auth Flow Overhaul

#### [MODIFY] [src/routes/signin.jsx](file:///c:/BookIT/Book/BookIt.co/src/routes/signin.jsx)
**Changes:**
- Login with **phone number + password** (not email)
- Role-based redirect:
  - `user` → `/home`
  - `merchant` (approved) → `/merchant`
  - `merchant_pending` → show inline message "Your merchant account is under admin review…"
  - `merchant_rejected` → show inline rejection message
  - `admin` → `/admin`
- Prevent duplicate submissions (disable button on submit)
- Rate-limit friendly: 500ms debounce on form submit
- Remove "Skip for now" → guest continues as guest from landing only
- Add password visibility toggle

#### [NEW] [src/routes/register.jsx](file:///c:/BookIT/Book/BookIt.co/src/routes/register.jsx)
**Two-step registration:**
1. Account type selector: "I'm a Student" / "I'm a Merchant/Owner"
2. User form: Full Name*, Phone*, Email (optional), Password*, Confirm Password*
3. Merchant form: Owner Name*, Canteen Name*, Phone*, Email (optional), Password*, Confirm Password*, Delivery Available (checkbox)

**Validation:**
- Phone: required, 10+ digits
- Password: strong rules (8+ chars, uppercase, number, special)
- Confirm password: must match
- Prevent double submit

**Merchant post-register:**
- Set role = `merchant_pending`
- Show approval message without redirecting to dashboard

#### [MODIFY] [src/routes/index.jsx](file:///c:/BookIT/Book/BookIt.co/src/routes/index.jsx)
- Landing page shows only **Sign In** + **Create Account** buttons
- No "Skip for now" on landing (only on sign-in page)
- Authenticated users redirected to `/home` automatically

---

### Phase 5 — Home & Navigation Changes

#### [MODIFY] [src/components/web/TopNav.jsx](file:///c:/BookIT/Book/BookIt.co/src/components/web/TopNav.jsx)
**Remove:**
- "Collections" link from nav bar
- "Apply as Merchant" link (for logged-in users)
- "Settings" icon link (moved to profile)
- "Support/LifeBuoy" icon link (moved to profile)

**Keep:**
- Canteens / Barbers tab links
- Cart icon
- Notification bell
- Profile / user dropdown
- Sign in button (for guests)
- Search bar with campus selector
- Admin / Merchant Dashboard links (role-based)

**Logo click:** Navigate to `/home`, refresh data

#### [MODIFY] [src/routes/home.jsx](file:///c:/BookIT/Book/BookIt.co/src/routes/home.jsx)
**Remove:**
- "Popular Near You" carousel section (carouselCategories item `popular-near-you`)

**Keep:**
- Collections section (3 cards)
- All Collections button inside collections section (links to `/collections`)
- Other carousels (Best Rated, Breakfast, Lunch, Snacks, Beverages, Healthy, Recommended)
- Filter bar
- Vendor grid

**Add:**
- GPS permission request on load
- Campus auto-detection / manual selector fallback
- Global search (food items, canteen names, barber names, services)

#### [MODIFY] [src/routes/profile.jsx](file:///c:/BookIT/Book/BookIt.co/src/routes/profile.jsx)
**Add:**
- Settings section (appearance: light/dark/eye-comfort, notifications toggles)
- Contact Admin section (support ticket form)
- Secure logout (clears all session data, redirects to `/`)

---

### Phase 6 — Location & Search

#### [NEW] [src/hooks/useLocation.js](file:///c:/BookIT/Book/BookIt.co/src/hooks/useLocation.js)
- Request `navigator.geolocation.getCurrentPosition`
- Calculate nearest campus using Haversine formula
- Store in context; if denied, show campus selector UI

#### [MODIFY] [src/components/web/TopNav.jsx] — Search Enhancement
- Global search input now searches:
  - Vendor names (canteen + barber)
  - Menu item names, categories
  - Barber services (haircut, shave, beard trim, grooming)
- Results ranked by: rating → popularity → distance → relevance
- Debounced 300ms search (rate-limit friendly)
- Results dropdown panel

---

### Phase 7 — API Service Layer (FastAPI-ready)

#### [NEW] [src/services/api.js](file:///c:/BookIT/Book/BookIt.co/src/services/api.js)
```js
// Base fetch wrapper
// - Reads VITE_API_BASE_URL from env
// - Attaches Bearer token from session storage
// - Handles 401 → session expiry flow
// - Centralized error handling
// - No sensitive env vars exposed
```

#### [NEW] [src/services/auth.service.js](file:///c:/BookIT/Book/BookIt.co/src/services/auth.service.js)
- `login(phone, password)` → POST /api/auth/login
- `register(data)` → POST /api/auth/register
- `logout()` → POST /api/auth/logout
- `refreshToken()` → POST /api/auth/refresh

#### [NEW] [src/services/vendor.service.js](file:///c:/BookIT/Book/BookIt.co/src/services/vendor.service.js)
- `getVendors(campus, kind)` → GET /api/vendors
- `getVendor(id)` → GET /api/vendors/:id
- `getMenu(vendorId)` → GET /api/vendors/:id/menu
- `searchVendors(query)` → GET /api/search

#### [NEW] [src/services/order.service.js](file:///c:/BookIT/Book/BookIt.co/src/services/order.service.js)
- `placeOrder(data)` → POST /api/orders
- `getOrder(id)` → GET /api/orders/:id
- `getMyOrders()` → GET /api/orders/mine
- `cancelOrder(id)` → DELETE /api/orders/:id

#### [NEW] [.env.example](file:///c:/BookIT/Book/BookIt.co/.env.example)
```
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_NAME=BookIt
VITE_CAMPUS_LAT=22.3149
VITE_CAMPUS_LNG=87.3105
```

---

### Phase 8 — Backend Scaffold

#### [NEW] backend/
```
backend/
  README.md              ← setup instructions
  requirements.txt       ← fastapi, uvicorn, pydantic, python-jose, passlib
  main.py                ← FastAPI app entry
  routers/
    auth.py              ← /api/auth/* endpoints (stubbed)
    vendors.py           ← /api/vendors/* endpoints (stubbed)
    orders.py            ← /api/orders/* endpoints (stubbed)
    merchant.py          ← /api/merchant/* endpoints (stubbed)
    admin.py             ← /api/admin/* endpoints (stubbed)
  models/
    user.py              ← Pydantic models
    vendor.py
    order.py
  core/
    security.py          ← JWT token helpers
    config.py            ← settings from env
```

---

### Phase 9 — Cleanup & Final Polish

#### [DELETE] .lovable/ directory
#### [MODIFY] src/routes/__root.tsx (→ .jsx)
- Remove `reportLovableError` import and usage
- Replace with clean error boundary

#### [DELETE] src/lib/lovable-error-reporting.ts
#### [DELETE] src/lib/api/example.functions.ts (TanStack Start server fn)
#### [DELETE] src/server.ts, src/start.ts (SSR entry points no longer needed)

#### [MODIFY] All route files
- Convert TypeScript annotations to JSDoc
- Remove all `console.log/error` (replace with `logger`)
- Remove TypeScript-specific syntax

#### [NEW] [src/routes/not-found.jsx](file:///c:/BookIT/Book/BookIt.co/src/routes/not-found.jsx)
#### [NEW] [src/routes/unauthorized.jsx](file:///c:/BookIT/Book/BookIt.co/src/routes/unauthorized.jsx)

---

## Verification Plan

### Build Verification
```bash
cd c:\BookIT\Book\BookIt.co
npm install
npm run build   # should produce dist/ with no errors
npm run dev     # dev server starts on localhost:5173
```

### Manual Verification Checklist
- [ ] Landing page shows only Sign In + Create Account
- [ ] User registration with phone validation works
- [ ] Merchant registration with all fields + delivery checkbox works
- [ ] Merchant pending state shows correct message
- [ ] Sign in with phone routes correctly by role
- [ ] "Collections" removed from TopNav
- [ ] "Apply as Merchant" removed for logged-in users
- [ ] "Popular Near You" section removed from home
- [ ] Settings accessible from Profile
- [ ] Contact Admin accessible from Profile
- [ ] Logo click reloads home correctly
- [ ] Merchant dashboard inaccessible to guest/user
- [ ] Password strength indicator shows on register
- [ ] All console.log stripped from production build
- [ ] No Lovable references remain in source
- [ ] Backend scaffold folder exists with stubs
