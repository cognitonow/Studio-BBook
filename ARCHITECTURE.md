# Beauty Book — Complete Architecture & Recreation Guide

This document describes the complete architecture of **Beauty Book** (a two-sided beauty services marketplace for Clients and Beauty Providers), audits every current disconnection between **Next.js**, **TanStack Query**, and **Firebase**, and provides a step-by-step blueprint to reconnect or recreate the application cleanly from scratch.

---

## 1. High-Level System Architecture

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                           BROWSER (React 18 / Next.js)                     │
│                                                                            │
│  UI Layer: Tailwind CSS + shadcn/ui (Radix) + Framer Motion / React Spring │
│  Client UI State (Zustand):                                                │
│    • useUserStore           (authenticated profile)                        │
│    • useDiscoverStore       (provider list + derived filter options)       │
│    • useProviderStore       (active provider profile)                      │
│    • useProviderSignUpStore (multi-step provider onboarding wizard)        │
│  Server State Cache (TanStack Query v5):                                   │
│    • QueryClientProvider + ReactQueryDevtools                              │
│  Firebase Client SDK (v12):                                                │
│    • Auth (email/password, ID tokens)                                      │
│    • Firestore (direct client reads/writes for user doc)                   │
│    • Functions (legacy httpsCallable wrappers in src/lib/data.ts)          │
└───────────────────────────┬──────────────────────────┬─────────────────────┘
                            │ Server Actions / fetch() │ Firebase SDK
                            ▼                          ▼
┌───────────────────────────────────────────┐  ┌─────────────────────────────┐
│        NEXT.JS 14 APP ROUTER SERVER       │  │      FIREBASE SERVICES      │
│                                           │  │                             │
│  • Server Components (SSR data loading)   │  │  • Firebase Auth            │
│  • Server Actions (src/app/actions/*)     │  │  • Cloud Firestore          │
│  • Route Handlers (src/app/api/*)         │  │  • Cloud Functions (v1)     │
│    - /api/auth/session (cookie sync)      │  │    createUserDocument       │
│    - /api/bookings     (transactional)    │  │    (europe-west2)           │
│    - /api/upload       (sharp local disk) │  │  • Firebase App Hosting     │
│    - /api/user         (role update)      │  │    (apphosting.yaml)        │
│  • Firebase Admin SDK (v13)               │  │  • Google Secret Manager    │
│    - ADC or Secret Manager credentials    │  │    (client & admin configs) │
└───────────────────────────────────────────┘  └─────────────────────────────┘
```

### Core Tech Stack
| Layer | Technology |
|---|---|
| Framework | Next.js `14.2.35` (App Router, `src/app/`), React `18.3.1`, TypeScript `5.3` |
| Styling & UI | Tailwind CSS `3.4`, shadcn/ui (Radix UI primitives), `lucide-react`, `sonner` + Radix Toast |
| Interactions | `framer-motion`, `@react-spring/web`, `react-swipeable` (Discover swipe deck), `@dnd-kit/*` (sortable portfolio), `recharts` |
| Forms & Validation | `react-hook-form`, `@hookform/resolvers`, `zod` |
| Server State | `@tanstack/react-query` v5 + `@tanstack/react-query-devtools` (`@tanstack/react-table` installed) |
| Client State | `zustand` v5 |
| Backend / BaaS | Firebase Client SDK v12, Firebase Admin SDK v13, Firebase Functions v6, Google Secret Manager |
| Media Processing | `sharp`, `file-type`, `isomorphic-dompurify` |

---

## 2. Route & Application Structure

### Public & Discovery Routes
| Route | Rendering | Purpose |
|---|---|---|
| `/` | Redirect (`next.config.js`) | Redirects to `/discover`. |
| `/discover` | Async Server Component (`force-dynamic`) → `DiscoverPageClient` | Main discovery experience: collapsible filter bar (Location, Category, Service), swipeable provider deck (`ExploreStack`), `ProviderPreviewCard` modal, collapsible "Your Favourites" and "Featured Providers" shelves. |
| `/search` | Client Component | Search input forwarding to `/providers?query=...`. |
| `/providers` | Client Component (TanStack Query) | Displays all providers or search results via `useQuery(['providers', query])`. |
| `/provider/[id]` | Async Server Component | Intended public provider profile page (currently a stub returning placeholder text). |
| `/book/[providerId]` | Client Component | Appointment date/time booking form calling `createBooking` Server Action. |
| `/about`, `/terms` | Static Server Components | Company info and legal terms. |
| `/db-test`, `/test` | Dev Diagnostics | Firebase client/admin connection test (`testAdminConnection`) and Tailwind test. |

### Authentication & Provider Onboarding Routes
| Route | Purpose |
|---|---|
| `/(auth)/sign-in`, `/(auth)/sign-up`, `/signup` | Standalone login/signup forms (`LoginView`, `SignupView`). Also rendered in a modal from `Header`'s "Get Started" button. |
| `/auth`, `/auth/form` | Role selection ("Beauty Pro" vs "Beauty Booker") and redirect router. |
| `/auth/provider-signup/business` | Step 1 (25%): Business name & location → `useProviderSignUpStore`. |
| `/auth/provider-signup/services` | Step 2: Category selection checkboxes. |
| `/auth/provider-signup/availability` | Step 3 (75%): Weekly Mon–Sun start/end time slots → `useProviderSignUpStore`. |
| `/auth/provider-signup/portfolio` | Step 4: Drag-and-drop sortable image upload (`/api/upload`) + social embed links (`@dnd-kit`). |
| `/auth/provider-signup/complete` | Step 5: Calls `createProviderProfile()` Server Action, upgrades user role to `provider`, sets custom Auth claim, clears store. |

### Protected Client & Provider Routes
| Route | Purpose |
|---|---|
| `/(protected)/(client)/account` | Edit display name (Firebase Auth `updateProfile` + Firestore `users/{uid}`). |
| `/(protected)/(client)/bookings` | Upcoming & past client bookings (`BookingsPageClient`). |
| `/(protected)/(client)/booking/manage/[bookingId]` | Booking details, status management, review submission (`ManageBookingPageClient`). |
| `/(protected)/(client)/messages` | Split-pane conversation list & chat thread (`getConversations`, `getMessagesForConversation`, `sendMessage`). |
| `/(protected)/(client)/my-lists` | Grid of user's favourited providers (`getFavouriteProviders`). |
| `/(protected)/(client)/notifications` | Full notifications feed (`NotificationsPageClient`). |
| `/(protected)/(client)/settings` | User name & (for providers) bio editor. |
| `/(protected)/(provider)/dashboard` | Role-aware dashboard rendering `ClientDashboard` or `ProviderDashboard`. |
| `/(protected)/(provider)/provider-account`, `provider-messages`, `provider-notifications`, `provider-settings`, `booking/manage` | Stub placeholder pages awaiting provider-specific implementations. |

---

## 3. Data & State Architecture

### 3.1 Firestore Data Model

Defined via Zod schemas in `src/lib/types.ts` and populated by `scripts/seed.ts`:

```text
firestore (default, europe-west2)
├── users/{uid}
│   ├── id, uid, name, email
│   ├── role: "user" | "provider" | "guest"
│   ├── profilePictureUrl, onboardingCompleted, createdAt
│   ├── favouriteProviders: string[]          (provider document IDs)
│   ├── badges: Badge[]
│   └── notifications/{notificationId}        (subcollection)
│       └── id, userId, title, message, description?, icon?, relatedEntityId?, isRead, createdAt
│
├── providers/{providerId}
│   ├── id, userId (links to users/{uid}), name, bio, email, phone?, website?
│   ├── profilePictureUrl, rating (0–5), reviewCount
│   ├── isPublic, isFeatured
│   ├── specialties: string[]
│   ├── badges: Badge[]
│   ├── availability: { monday..sunday: TimeSlot[], exceptions: Record<date, TimeSlot[]> }
│   ├── locations: [{ id, lat, lng, address, city, state }]
│   ├── services: [{ id, name, description, price, duration, category? }]
│   ├── portfolio: [{ imageUrl, caption }]
│   └── (conflicting subcollection in services.ts/mutations.ts: services/{serviceId})
│
├── bookings/{bookingId}
│   ├── id, providerId, clientId, serviceId
│   ├── startTime (ISO), endTime (ISO), totalPrice, createdAt
│   └── status: "pending" | "confirmed" | "completed" | "cancelled" | "review"
│
├── reviews/{reviewId}                        (composite index: providerId ASC, createdAt DESC)
│   ├── id, providerId, clientId, bookingId
│   └── rating (1–5), comment, author, createdAt
│
└── conversations/{conversationId}
    ├── id, participantIds: string[] (sorted), lastMessage, createdAt, updatedAt
    └── messages/{messageId}                  (subcollection)
        └── id, conversationId, senderId, content, isRead, bookingId?, createdAt
```

#### Firestore Composite Indexes (`firestore.indexes.json`)
- Collection `reviews`: `providerId` (`ASCENDING`), `createdAt` (`DESCENDING`).

#### Cloud Functions (`functions/src/index.ts`)
- `createUserDocument` (`europe-west2`, `auth.user().onCreate`): Automatically creates `users/{uid}` in Firestore with default role `"user"`, server timestamp, default avatar, and empty arrays.

### 3.2 Authentication & Session Synchronization Flow

1. **Bootstrap (`src/app/layout.tsx`)**: Server Component calls `getFirebaseWebAppConfig()` (reads `NEXT_PUBLIC_FIREBASE_*` env vars first, or falls back to Google Secret Manager secret `FIREBASE_WEBAPP_CONFIG_SECRET_NAME`) and passes `config` to `<FirebaseProvider>`.
2. **Client Auth (`src/context/firebase-context.tsx`)**:
   - Initializes Firebase Client SDK (`app`, `auth`, `db`, `functions`).
   - Subscribes to `onAuthStateChanged`.
   - On sign-in: fetches Firebase ID token → `POST /api/auth/session` → Admin SDK mints a 14-day `httpOnly` `__session` cookie → reads `users/{uid}` from Firestore → updates `useUserStore` → redirects incomplete providers to `/auth/provider-signup`.
   - On sign-out: `DELETE /api/auth/session` clears `__session` cookie and resets `useUserStore`.
3. **Server Auth**:
   - `src/lib/get-user-server.ts` (`getUser`): Reads `__session` cookie → verifies via `adminAuth.verifySessionCookie(token, true)` → loads `users/{uid}` (auto-creating if missing).
   - `src/lib/auth-server.ts` (`getAuthenticatedUser`): Reads `Authorization: Bearer <idToken>` header → verifies via `adminAuth.verifyIdToken(token, true)`. *(See Section 4 for why this breaks Server Actions.)*

### 3.3 TanStack Query Architecture

- **Providers**: `QueryClientProvider` is configured in both `src/lib/query-provider.tsx` and `src/components/providers.tsx` (with `ReactQueryDevtools`).
- **Active Queries**:
  - `['providers', query]` in `src/app/providers/page.tsx` → calls `searchProviders(query)` or `getProviders()`.
  - `['notifications']` in `src/components/notifications-dropdown.tsx` → calls `getNotifications()`, gated by `enabled: !!user`, with a `useMutation` invalidating `['notifications']`.
- **Zustand Stores**:
  - `useUserStore` (`src/hooks/use-user-store.ts`): Holds current `User` + `isLoading` flag (controls `AppShell` full-page spinner).
  - `useDiscoverStore` (`src/hooks/use-discover-store.ts`): Holds `allProviders`, `filteredProviders`, active filters (`location`, `category`, `service`), and derived dropdown options.
  - `useProviderSignUpStore` (`src/hooks/use-provider-signup-store.ts`): Persists wizard inputs across `/auth/provider-signup/*` routes.
  - `useProviderStore` (`src/hooks/use-provider-store.ts`): Holds the logged-in provider's document for settings.

### 3.4 Server Actions & API Routes Inventory

**API Route Handlers (`src/app/api/`)**:
- `POST /api/auth/session` & `DELETE /api/auth/session`: Mints/clears `__session` cookie.
- `POST /api/auth/session/logout`: Alternate logout cookie clearer.
- `POST /api/bookings`: Bearer-authenticated transactional booking creation with 30-minute future buffer and time-slot overlap conflict detection (`409 Conflict`).
- `POST /api/upload`: Validates magic bytes + 5MB limit, resizes/sanitizes via `ServerImageProcessor` (`sharp` + `DOMPurify`), saves to `public/uploads/<uuid>.<ext>`.
- `POST /api/user`: Updates `users/{uid}.role` in Firestore *(note: currently unauthenticated!)*.

**Server Actions (`src/app/actions/`)**:
- `providers.ts`: `getProviders`, `getProvider`, `getProviderByUserId`, `getExploreQueueProviders`, `updateProvider`, `searchProviders`, `getFavouriteProviders`, `getBookingHistoryForProvider`.
- `bookings.ts`: `getBookingById` (with participant authorization check).
- `review.ts`: `getReviews`, `createReview` (atomic Firestore transaction creating review + recalculating provider `rating` & `reviewCount`).
- `messages.ts`: `createConversation` (deduplicated sorted `participantIds`), `getConversations`, `getMessagesForConversation`, `sendMessage`.
- `notifications.ts`: `getNotifications` (reads `users/{uid}/notifications`, ordered by `createdAt desc`).
- `create-provider-profile.ts`: `createProviderProfile` (creates `providers/{id}`, updates `users/{uid}` role/onboarding, sets Firebase Auth custom claim `{ role: 'provider' }`).
- `mutations.ts`: `createBooking`, `confirmBooking`, `cancelBooking`, `addReview`, `createReview`, `addService`, `updateService`, `deleteService`.
- `services.ts`: `getServicesForProvider`.
- `user.ts`: **Mocked** (`toggleFavouriteProvider`, `getUserById`, `updateUser`, `getCurrentUser`).
- `dashboard.ts`: **Mocked/Stubbed** (`getClientDashboardData`, `getProviderDashboardData`, etc.).
- `test-admin-connection.ts`: Admin SDK diagnostic helper.

---

## 4. Forensic Audit: Why Everything Is Disconnected Right Now

When recreating or repairing this app, these are the exact root causes behind the disconnected state:

| # | Area | What Is Broken / Disconnected | Where |
|---|---|---|---|
| 1 | **Firebase Admin Credentials** | Server Actions call `getDb()` which tries Google Secret Manager or ADC (`applicationDefault()`). Without local ADC or a service account key, Admin SDK fails and `getProviders()` catches the error and returns `[]`. | `src/lib/firebase-server.ts` |
| 2 | **Duplicate Root Providers** | `layout.tsx` wraps children in `<FirebaseProvider>` + `<QueryProvider>`, and then `components/providers.tsx` wraps them **again** in a second `<QueryClientProvider>` + `<FirebaseProvider>`, causing duplicate auth listeners and split query caches. | `src/app/layout.tsx`, `src/components/providers.tsx` |
| 3 | **Conflicting Server Auth Helpers** | `getUser()` verifies the `__session` cookie, while `getAuthenticatedUser()` expects an `Authorization: Bearer` header—which Next.js Server Actions called from client components never send. Every action using `getAuthenticatedUser()` fails auth. | `src/lib/auth-server.ts` vs `src/lib/get-user-server.ts` |
| 4 | **Mocked User & Dashboard Actions** | `user.ts` uses an in-memory `mockUsers` array instead of Firestore (`getCurrentUser` fails for real Firebase UIDs; `toggleFavouriteProvider` is a no-op). `dashboard.ts` returns empty arrays and hardcoded mock stats. `useUserStore` initializes with a hardcoded `mockUser`. | `src/app/actions/user.ts`, `src/app/actions/dashboard.ts`, `src/hooks/use-user-store.ts` |
| 5 | **TanStack Query Under-Connected** | Only `/providers` and `NotificationsDropdown` use `useQuery`. Bookings, Messages, Dashboard, Favourites, and Booking Management use raw `useEffect` + `useState` instead of shared TanStack Query hooks and cache invalidation. | `src/app/(protected)/**/*`, `src/components/discover-page-client.tsx` |
| 6 | **Missing Cloud Functions** | `src/lib/data.ts` calls 5 `httpsCallable` functions (`getServices`, `addService`, `getServicesByIds`, `getClientHistoryByName`, `getBookingById`), none of which exist in `functions/src/index.ts`. | `src/lib/data.ts`, `functions/src/index.ts` |
| 7 | **Schema Drift Across Codebase** | • **Roles**: `signup-view.tsx` writes `role: 'client'`, while `UserRole` enum expects `'user'`.<br>• **Services**: Stored in 3 places—embedded array (`providers.services`), subcollection (`providers/{id}/services`), and top-level `services`.<br>• **Bookings**: `BookingSchema` uses `clientId`/`startTime`/`endTime`/`totalPrice`; `/api/bookings` uses `userId`/`bookingTime`/`duration`.<br>• **Conversations**: `seed.ts` writes `participants` + `text`; `messages.ts` queries `participantIds` + `content`. | `signup-view.tsx`, `scripts/seed.ts`, `src/app/api/bookings/route.ts`, `src/app/actions/messages.ts`, `mutations.ts` |
| 8 | **Messaging & Onboarding Bugs** | • `messages/page.tsx` passes `otherParticipant.id` instead of `selectedConversation.id` to `sendMessage()`.<br>• Provider signup `/services` never saves to `useProviderSignUpStore`; `/complete` requires `bio`, which no step collects.<br>• `ProviderDashboard` links to `/auth/provider-signup/business-info` (actual route is `/business`) and `Header` links to `/dashboard/provider` (actual route is `/dashboard`). | `messages/page.tsx`, `provider-signup/*`, `provider-dashboard.tsx`, `header.tsx` |
| 9 | **Restrictive Firestore Rules & Ephemeral Uploads** | `firestore.rules` only allows `users/{userId}` (denying all client reads to `providers`, `bookings`, `reviews`, `conversations`, `notifications`). `/api/upload` writes to local disk (`public/uploads`) instead of Firebase Storage. | `firestore.rules`, `src/lib/image/image-processor.ts` |
| 10 | **Unauthenticated Role Endpoint & Debug Leftovers** | `POST /api/user` accepts any `{ uid, role }` without verifying auth. `AppShell` contains a leftover `100px` red debug div. | `src/app/api/user/route.ts`, `src/components/layout/app-shell.tsx` |

---

## 5. Step-by-Step Guide to Recreate Beauty Book Cleanly

### Phase 1 — Firebase Project & Local Environment Setup

1. **Create a Firebase Project** in the Firebase Console:
   - Enable **Authentication** (Email/Password + optionally Google Sign-In).
   - Enable **Cloud Firestore** (region `europe-west2`, or your preferred region).
   - Enable **Firebase Storage** (for portfolio & avatar uploads).
   - Register a **Web App** to obtain the client SDK config.
   - Generate a **Service Account Private Key** (*Project Settings → Service accounts → Generate new private key*) for local/server Firebase Admin SDK access.

2. **Configure `.env.local`** (never commit secrets):
   ```env
   # Client Firebase SDK
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<project-id>.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=<project-id>
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=<project-id>.firebasestorage.app
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...

   # Server Firebase Admin SDK (choose ONE approach)
   # Option A (local dev / non-GCP):
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
   # Option B (GCP / Firebase App Hosting with Secret Manager):
   FIREBASE_SERVICE_ACCOUNT_SECRET_NAME=firebase-service
   FIREBASE_WEBAPP_CONFIG_SECRET_NAME=firebase-client-config-v1
   ```
   *(For local development without cloud credentials, you can also run `firebase emulators:start` using `firebase.json`, which configures Auth on `:9099` and Firestore on `:8080`.)*

3. **Deploy Firestore Rules & Composite Indexes**:
   Update `firestore.rules` so authenticated users can safely read public providers/reviews and access their own bookings/conversations/notifications, while sensitive writes (role escalation, review aggregation, transactional booking conflict checks) go through the Admin SDK:
   ```text
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
         match /notifications/{notificationId} {
           allow read, update: if request.auth != null && request.auth.uid == userId;
         }
       }
       match /providers/{providerId} {
         allow read: if resource.data.isPublic == true || (request.auth != null && resource.data.userId == request.auth.uid);
         allow write: if request.auth != null && resource.data.userId == request.auth.uid;
       }
       match /reviews/{reviewId} {
         allow read: if true;
         allow write: if false; // Created via transactional Server Action
       }
       match /bookings/{bookingId} {
         allow read: if request.auth != null &&
           (resource.data.clientId == request.auth.uid || resource.data.providerUserId == request.auth.uid);
         allow write: if false; // Created/updated via transactional API/Server Actions
       }
       match /conversations/{conversationId} {
         allow read: if request.auth != null && request.auth.uid in resource.data.participantIds;
         match /messages/{messageId} {
           allow read: if request.auth != null &&
             request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participantIds;
         }
       }
     }
   }
   ```
   Deploy indexes (`reviews`: `providerId ASC, createdAt DESC`) and Cloud Functions (`createUserDocument`) with:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,functions
   ```

4. **Seed Sample Data**:
   Align `scripts/seed.ts` to the canonical schema (use `participantIds` and `content` on conversations/messages, set `isFeatured` on a few providers, include `uid: userId` on users) and run:
   ```bash
   npm run db:seed
   ```

---

### Phase 2 — Unified Provider Tree (Firebase + TanStack Query)

Collapse the duplicate providers in `src/app/layout.tsx` and `src/components/providers.tsx` into **one** clean provider tree:

```tsx
// src/app/layout.tsx (Server Component)
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const firebaseConfig = await getFirebaseWebAppConfig();
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers firebaseConfig={firebaseConfig}>{children}</Providers>
      </body>
    </html>
  );
}

// src/components/providers.tsx (Client Component)
export function Providers({ children, firebaseConfig }: Props) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 min
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <FirebaseProvider config={firebaseConfig}>
        <TooltipProvider>
          {children}
          <Toaster />
          <ReactQueryDevtools initialIsOpen={false} />
        </TooltipProvider>
      </FirebaseProvider>
    </QueryClientProvider>
  );
}
```

---

### Phase 3 — Canonical Auth & Server Data Layer

1. **Single Server Auth Helper**: Standardize all Server Actions and Route Handlers on the `httpOnly` `__session` cookie (`getUser()` in `src/lib/get-user-server.ts`), with optional `Authorization: Bearer` fallback for external API calls.
2. **Replace All Mocked Server Actions**:
   - `src/app/actions/user.ts`: Implement `getCurrentUser()`, `updateUser()`, and `toggleFavouriteProvider()` using Firestore `FieldValue.arrayUnion` / `FieldValue.arrayRemove` on `users/{uid}.favouriteProviders`.
   - `src/app/actions/dashboard.ts`: Query `bookings` (`where('clientId', '==', uid)` or `where('providerId', '==', provider.id)`), split upcoming vs past by `startTime` & `status`, and aggregate real earnings/booking counts/ratings.
   - `src/hooks/use-user-store.ts`: Initialize `user: null` (remove hardcoded `mockUser`).
   - Delete unused legacy callable wrappers in `src/lib/data.ts` (or implement them as Server Actions).
3. **Unify Canonical Schemas**:
   - Use `role: UserRole.User` (`'user'`) consistently in `SignupView`, `createUserDocument`, and `DashboardPage`.
   - Store provider services in **one** place (either embedded `providers/{id}.services[]` or subcollection `providers/{id}/services`—embedded array is simpler for Discover filtering and single-read provider cards).
   - Unify bookings on `{ id, providerId, providerUserId, clientId, serviceId, startTime, endTime, duration, totalPrice, status, createdAt }` and keep the transactional overlap check from `src/app/api/bookings/route.ts`.
   - Upload portfolio images in `/api/upload` to Firebase Storage (`getStorage().bucket()`) instead of local disk.

---

### Phase 4 — Wire Everything Through TanStack Query

Create a central query key factory and typed hooks module (`src/hooks/queries.ts`) so every client screen shares one reactive cache:

```ts
export const queryKeys = {
  providers: (search?: string) => ['providers', search ?? 'all'] as const,
  provider: (id: string) => ['provider', id] as const,
  favourites: (uid: string) => ['favourites', uid] as const,
  bookings: (uid: string, role: string) => ['bookings', role, uid] as const,
  booking: (id: string) => ['booking', id] as const,
  reviews: (providerId: string) => ['reviews', providerId] as const,
  conversations: (uid: string) => ['conversations', uid] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
  notifications: (uid: string) => ['notifications', uid] as const,
};
```

**Recommended Query & Mutation Wiring**:
- **Discover & Favourites**: Hydrate initial SSR providers into TanStack Query (or fetch via `useQuery(queryKeys.providers())`); implement `toggleFavouriteProvider` with `useMutation` + optimistic `onMutate` update + `onSettled` invalidation of `['favourites', uid]`.
- **Bookings & Dashboard**: Replace `useEffect` in `/bookings`, `/dashboard`, and `/booking/manage/[bookingId]` with `useQuery(queryKeys.bookings(...))` and `useMutation` for `createBooking`, `confirmBooking`, `cancelBooking`, and `createReview` (invalidating `bookings`, `reviews`, and `provider`).
- **Messages**: Use `useQuery(queryKeys.conversations(uid))` and `useQuery(queryKeys.messages(selectedConversation.id))` (or attach a Firestore `onSnapshot` listener that calls `queryClient.setQueryData` for real-time updates) and pass `selectedConversation.id` into `sendMessage`.
- **Notifications**: Wire `NotificationItem` mutation to a real `markNotificationAsRead(notificationId)` Server Action that updates `users/{uid}/notifications/{id}.isRead = true` and invalidates `queryKeys.notifications(uid)`.

---

### Phase 5 — Complete Remaining UI Flows

1. **Provider Onboarding Wizard**: Persist selected services in `/services` to `useProviderSignUpStore`, add a `bio` input (either on `/business` or `/portfolio`), and fix broken links (`/dashboard/provider` → `/dashboard`, `/business-info` → `/business`).
2. **Public Provider Profile (`/provider/[id]`)**: Render `ProviderProfileView` with services, availability, portfolio gallery, reviews, and direct "Book Now" CTA to `/book/[providerId]`.
3. **Booking Form (`/book/[providerId]`)**: Load the provider's real services & availability slots via `useQuery`, compute `endTime` and `totalPrice` from the selected service, and submit to the transactional booking endpoint.
4. **Provider Management Pages**: Implement `/provider-account`, `/provider-messages`, `/provider-notifications`, `/provider-settings`, and `/booking/manage` (using `@tanstack/react-table` for booking/client tables) and remove the leftover red debug spacer in `src/components/layout/app-shell.tsx`.
