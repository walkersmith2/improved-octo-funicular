# Login and MFA demo

This project demos a simple login and MFA (email/password + OTP) experience. Built with React and the MUI component library.

## Technologies used
- React
- MUI Component Library
- React Router
- Vitest + React Testing Library

## Setup/install instructions
1. Clone/download the repository: https://github.com/walkersmith2/improved-octo-funicular.git
2. Open in IDE of choice
3. Run `npm install`

## Local run instructions
- Run app: `npm run dev`
- Run tests: `npx vitest run`

## Mock user credentials/roles
### Admin (Read/Write privileges):
- email: admin@email.com
- password: pw

### User (Read privileges):
- email: user@email.com
- password: pw

## How to test the login/MFA flow
1. Log in using one of the credentials above (Admin gets read/write access, User gets read-only)
2. Enter the OTP shown in the pop-up notification to complete login

## Key design decisions

**Auth & session flow**
- Session state tracks whether a user is logged in; `AuthContext` holds this state app-wide.
- Unauthenticated users are redirected to the login page via `ProtectedRoute`.
- Login succeeds → navigates to the OTP page → successful OTP sets session state and navigates to the protected homepage.
- The Edit button on the homepage is enabled/disabled based on role (admin vs. user).
- Logout sets session to null, redirecting back to login.

**Form validation**
- Login/signup forms check for valid email format in email input fields.
- Login/signup forms check for matching credentials and display an error message when invalid.

**Testing**
- Tests were AI-generated and reviewed.
- Suites are component-level: they mock `AuthContext` and `react-router`'s `useNavigate`/`useLocation` at the module boundary, and assert on rendered output and behavior after user interactions (clicks, typing).

## Known limitations
- **Form validation is basic:**
    - Email format validation uses browser's native HTML5 validation UI, instead of custom error message used for other form validation. Results in mix of styling.
    - Signup form does not enforce password requirements (minimum length, special characters, etc.).
- **Auth calls are synchronous.** `AuthContext` methods (`loginUser`, `verifyOtp`, `signUpUser`) return immediately rather than as promises. A production version would be async.
- **OTP is passed directly to the client** for demo purposes. In production, the OTP would never be exposed to the frontend.

## AI usage
- Test file generation
- Debugging
- README formatting