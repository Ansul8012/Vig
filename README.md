# Vigyaan — AI-Powered Library (Frontend)

Pure frontend (React + Vite + Tailwind + Zustand) wired to the Express backend at **`http://localhost:5002`**. No dummy data — every feature reads/writes through [`src/lib/api.js`](src/lib/api.js).

---

## 1. Run

```bash
bun install        # or: npm install
bun run dev        # starts Vite on http://localhost:8080
```

Backend must be running on **`http://localhost:5002`** (change `API_BASE_URL` in `src/lib/api.js` if different).

---

## 2. Auth (QR-only, no password)

Both students and admins authenticate using the QR code on their ID card.

- **Login**: scan QR → `POST /auth/{role}/login` with `{ qrId }`
- **Signup**: fill profile → scan QR → `POST /auth/{role}/signup` with `{ ...profile, qrId }`

Backend returns `{ token, user }`. Token persists in `localStorage.vigyaan_token` and is auto-attached via Axios interceptor. `401` triggers auto-logout.

---

## 3. QR scanning

Component: [`src/components/QRScanner.jsx`](src/components/QRScanner.jsx) — wraps [`html5-qrcode`](https://github.com/mebjas/html5-qrcode).

Behavior: opens device camera on mount; on a successful scan it **stops the camera, releases tracks, and calls `onScan(decodedText)`**. On unmount/cancel the camera is also fully released.

Usage:
```jsx
<QRScanner
  onScan={(qrId) => { /* decoded text e.g. "Vigyan-Entry-101" */ }}
  onClose={() => setShow(false)}
/>
```

---

## 4. API map (all endpoints)

Base URL: `http://localhost:5002/api`

### 4.1 Auth — `authAPI`
| Method | Endpoint | Payload |
|---|---|---|
| POST | `/auth/student/signup` | `{ studentId, fullName, email, course, completionYear, qrId }` |
| POST | `/auth/student/login`  | `{ qrId }` |
| POST | `/auth/admin/signup`   | `{ staffId, fullName, email, department, qrId }` |
| POST | `/auth/admin/login`    | `{ qrId }` |
| GET  | `/auth/me`             | – (returns current user; used for student's issued books on dashboard) |

### 4.2 Books — `booksAPI`
| Method | Endpoint | Notes |
|---|---|---|
| GET    | `/books` | full catalog |
| GET    | `/books/search?q=` | keyword search |
| GET    | `/books/:id` | single book |
| GET    | `/books/qr?qrId=` | resolve a book by QR (Vigyaan helper) |
| POST   | `/books` | admin — `{ title, author, category, isbn, shelf, emoji, description, totalCopies, qrId }` |
| PUT    | `/books/:id` | admin |
| DELETE | `/books/:id` | admin |

### 4.3 Requests — `requestsAPI`
| Method | Endpoint | Payload | Used in |
|---|---|---|---|
| GET    | `/requests?status=&type=` | – | admin queue, Vigyaan |
| GET    | `/requests/mine` | – | StudentDashboard |
| POST   | `/requests/issue` | `{ bookId }` | LibraryView |
| POST   | `/requests/return` | `{ bookId }` | StudentDashboard |
| POST   | `/requests/:id/fulfill` | `{ months }` for issue, `{}` for return | admin |
| DELETE | `/requests/:id` | – | student cancels |

### 4.4 Students (admin) — `studentsAPI`
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/admin/students?search=&status=` | list |
| GET | `/admin/students/overdue` | overdue list (AdminDashboard) |
| GET | `/admin/students/:id` | single profile |
| PUT | `/admin/students/:id/deactivate` | revoke access |
| PUT | `/admin/students/:id/reactivate` | restore access |
| DELETE | `/admin/students/:id` | hard delete (rarely used) |

> Frontend revoke uses **deactivate**, not delete.

### 4.5 Slots — `slotsAPI`
| Method | Endpoint | Payload |
|---|---|---|
| GET  | `/slots` | today + tomorrow |
| GET  | `/slots/mine` | student's bookings |
| POST | `/slots/book` | `{ slotId }` |
| POST | `/slots/cancel` | `{ slotId }` |
| GET  | `/slots/admin?date=YYYY-MM-DD` | admin view |

### 4.6 Vigyaan kiosk — `vigyaanAPI` (admin only)
| Method | Endpoint | Payload |
|---|---|---|
| GET  | `/vigyaan/status` | – |
| POST | `/vigyaan/open` | – |
| POST | `/vigyaan/close` | `{ qrId }` (admin's QR) |
| POST | `/vigyaan/verify-student` | `{ qrId, requestId }` |
| POST | `/vigyaan/verify-book` | `{ qrId, requestId }` |
| POST | `/vigyaan/issue` | `{ requestId, months }` (also fulfills the request) |
| POST | `/vigyaan/return` | `{ requestId }` (also fulfills the request) |

### 4.7 AI — `aiAPI`
| Method | Endpoint | Payload |
|---|---|---|
| POST | `/ai/chat` | `{ message }` → `{ reply }` (student only) |

---

## 5. Vigyaan kiosk flow

Open: any admin clicks **Open Vigyaan Station** → `POST /vigyaan/open` → kiosk locks (browser back is blocked).

**Issue**:
1. Click **Process** → camera opens for student QR → `POST /vigyaan/verify-student`.
2. Show shelf location.
3. Camera opens for book QR → `POST /vigyaan/verify-book`.
4. Pick months → `POST /vigyaan/issue` → success.

**Return**:
1. Student QR → 2. Book QR → 3. Place at shelf → `POST /vigyaan/return`.

**Close**: admin clicks **Close Vigyaan** → scans admin QR → `POST /vigyaan/close { qrId }` → kiosk unlocks → navigate `/admin`.

The QR scanner used inside Vigyaan is purely a **verification middleware** — it is independent from auth and only confirms identity for the active request before issuing/returning.

---

## 6. Project map

```
src/
├── lib/
│   └── api.js                  ← ALL backend endpoints
├── components/
│   ├── QRScanner.jsx           ← html5-qrcode wrapper
│   ├── AIAssistant.jsx
│   └── ProtectedRoute.jsx
├── store/                      ← Zustand stores; one per domain
│   ├── authStore.js
│   ├── bookStore.js
│   ├── requestStore.js
│   ├── slotStore.js
│   ├── studentStore.js
│   └── vigyaanStore.js
└── pages/
    ├── StudentAuth.jsx         ← QR login/signup
    ├── AdminAuth.jsx           ← QR login/signup
    ├── StudentDashboard.jsx    ← /auth/me + my requests + return
    ├── AdminDashboard.jsx      ← stats + overdue
    ├── ManageBooks.jsx         ← books CRUD
    ├── ManageStudents.jsx      ← deactivate / reactivate
    ├── LibraryView.jsx         ← student catalog + raise issue
    ├── AdminLibraryView.jsx    ← admin catalog
    ├── SlotBooking.jsx         ← slots CRUD
    └── VigyaanDigitalLibrary.jsx ← kiosk
```

---

## 7. Change the backend URL

Edit one line in [`src/lib/api.js`](src/lib/api.js):

```js
export const API_BASE_URL = 'http://localhost:5002/api';
```

---

## 8. Expected response shapes (cheat sheet)

```ts
// Auth
POST /auth/*/login | /signup → { token: string, user: { id, role, ... } }
GET  /auth/me                → { user: { ..., issuedBooks: [...] } } | user

// Lists — accept either a raw array or { books|students|slots|requests: [...] }
GET /books              → { books: [...] } | [...]
GET /admin/students     → { students: [...] } | [...]
GET /requests           → { requests: [...] } | [...]
GET /slots              → { slots: [...] } | [...]
GET /admin/students/overdue → { students: [...] } | { overdue: [...] } | [...]

// Single create/update — accept either the item or { book|request|...: item }
POST /books             → { book } | book

// Vigyaan verification — 2xx on success, 4xx + { message } on failure
POST /vigyaan/verify-student { qrId, requestId } → 200 OK
POST /vigyaan/verify-book    { qrId, requestId } → 200 OK
POST /vigyaan/close          { qrId }            → 200 OK
```

The Zustand stores normalize both shapes — no frontend change needed.
