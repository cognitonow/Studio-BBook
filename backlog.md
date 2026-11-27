# Project Backlog

## High-Priority Bugs & Refactors

- [ ] **Fix Broken Provider Onboarding Flow (Critical):**
    - **Problem:** The provider onboarding process is a dead end. The "Add Services" page (`.../services`) attempts to navigate to a non-existent page (`.../availability`), causing a 404 error and preventing providers from completing their profile setup.
    - **Task 1:** Create the missing `availability` page component (`src/app/auth/provider-signup/availability/page.tsx`).
    - **Task 2:** Create the final `portfolio` and `complete` pages to finish the flow.

- [ ] **Fix Service Data Loss During Onboarding (Critical):**
    - **Problem:** On the "Add Services" page (`.../services`), newly added services are only stored in local component state and are not persisted. This results in complete data loss when the user navigates away.
    - **Task:** Modify the `.../services/page.tsx` component to save the added services to the `useProviderSignUpStore` (Zustand store) before navigating to the next step.

- [ ] **Fix Favourite Functionality (State Desynchronization):**
    - **Problem:** The `DiscoverPageClient` does not fetch a user's existing favourites when it loads. This causes the "Your Favourites" list to appear empty after a user navigates away and returns.
    - **Task:** In `discover-page-client.tsx`, use a `useEffect` hook to fetch the user's favourites and initialize the `favourites` state.

- [ ] **Refactor Review Fetching (Inefficient Data Fetching):**
    - **Problem:** The `ProviderPreviewCard` component uses a manual `useEffect` to fetch reviews, bypassing the app's caching layer (TanStack Query) and causing excessive network requests.
    - **Task:** In `provider-preview-card.tsx`, refactor the review fetching to use the `useQuery` hook for better performance and caching.

- [ ] **Implement Missing Navigation:**
    - **Problem:** The "View Full Profile" button in the `ProviderProfileView` component is not functional.
    - **Task:** Wire up the button using `useRouter` from `next/navigation` to navigate to the provider's full detail page.

- [ ] **Missing `serviceName` in `createBooking` function call:**
    - **Problem:** The `createBooking` function in `src/app/book/[providerId]/page.tsx` is being called without the required `serviceName` property.
    - **Task:** Add a placeholder for now, with a comment indicating it should be dynamic.

## Code Quality & Best Practices Audit

- [ ] **Address Lost Role Selection in Auth Flow:**
    - **Problem:** The `/auth/form` page ignores the `role` query parameter selected on the `/auth` page, losing the user's initial intent.
    - **Task:** Refactor `/auth/form` or the sign-in/sign-up pages to correctly capture and utilize the `role` parameter.

- [ ] **Improve UI Consistency in Provider Onboarding:**
    - **Problem:** The UI/UX is inconsistent across the provider onboarding flow (e.g., the progress bar is missing from the "Add Services" page).
    - **Task:** Add the `<Progress />` component to all steps of the provider onboarding flow to provide a consistent user experience.

- [ ] **Update Provider Cards with Onboarding Fields:**
    - **Problem:** Provider cards across the application may not display all the new information captured during the updated onboarding flow.
    - **Task 1:** Audit all provider card components (`ExploreProviderCard`, `IntroCard`, `OutroCard`, etc.) to identify missing fields.
    - **Task 2:** Update the card components to display the new data (e.g., services, availability, bio).
    - **Task 3:** Implement cross-checks to ensure data consistency between the database and the displayed content.

- [ ] **Standardize Data Fetching:**
    - **Task:** Conduct a codebase-wide review to ensure all server data fetching is consistently handled by TanStack Query (`useQuery`) where appropriate.

- [ ] **Error Handling Review:**
    - **Task:** Systematically check all server actions and data fetching calls to ensure potential errors are caught and handled gracefully.

- [ ] **Security & Authorization Check:**
    - **Task:** Review all server actions that modify data to ensure they have robust authorization checks.

- [ ] **Code Cleanup:**
    - **Task:** Perform a general audit to identify and remove unused variables, functions, and imports.
