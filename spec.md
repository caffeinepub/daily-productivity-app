# Specification

## Summary
**Goal:** Add Internet Identity-based authentication to the Daily Productivity App, gating access to the app and all backend calls behind a sign-in flow.

**Planned changes:**
- Add a dedicated landing/sign-in screen shown to unauthenticated users, featuring a "Sign In / Sign Up with Internet Identity" button, styled with the app's existing dark-mode glassmorphism theme (gold accents, navy background)
- Prevent access to all app pages (Dashboard, Schedule, Streak, Timer) until the user is authenticated
- Redirect users to the Dashboard after successful Internet Identity login
- Add a "Sign Out" button in the sidebar for authenticated users; clicking it logs them out and returns them to the landing screen
- Gate all backend canister calls (getTasks, createTask, updateTask, deleteTask, markTaskComplete, getStreakData, recordActivity, getDailyQuote) so they only execute when a valid authenticated actor is available
- Scope all user data by Internet Identity principal so each user only accesses their own tasks and streak data
- Handle expired sessions gracefully by returning the user to the sign-in screen instead of showing errors

**User-visible outcome:** Unauthenticated visitors see a sign-in screen and cannot access app content. After logging in with Internet Identity, users are taken to the Dashboard and can use the full app. A Sign Out button in the sidebar lets users log out at any time.
