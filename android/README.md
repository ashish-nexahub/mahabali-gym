# Mahabali Gym — Native Android App (Kotlin + Jetpack Compose)

Native Android client for **Mahabali Gym** covering **Public Showcase**, **Gym Members**, **Coaches**, and **Housekeeping**, connected to the existing ASP.NET Core 9.0 backend (`MainLayer/`). The existing React/Vite web frontend (`src/`) remains untouched for web & Admin Dashboard usage.

## Features Included

- **Public & Auth**
  - Live Arena occupancy gauge, Membership Plans & Coaches showcase
  - Sign In (`User ID` or mobile), Forgot Password reset, and New Member Registration
  - In-app **Server Settings** dialog (default emulator URL: `http://10.0.2.2:4000/`)
- **Member Portal**
  - Mandatory Admission & Health Declaration onboarding gate
  - Digital Boarding Pass with scannable ZXing QR Code (`qrToken`) & 1-tap Gym Check-In/Out
  - Week-1 Starter Guide / Coach Workout Checklist, Diet Macros, Personal Records (PRs)
  - Attendance log, Payment Receipts, and Plan Renewal checkout
- **Coach Portal**
  - GPS Location Punch-In/Out (Android `LocationManager` + Haversine geofence / Open Location Authority)
  - Assigned Members list with Workout Block assignment, Diet target updates & PR logging
  - Monthly Attendance Calendar + Leave / Regularize / Half-Day requests
  - Salary Slips, GPS punch logs & NexaHub IT Support ticket form
- **Housekeeping Portal**
  - GPS Location Punch-In/Out
  - Today's Sanitization Score + interactive zone checklist & quick task creation
  - Material Requirements requests & Maintenance Issue reporting
  - Monthly Attendance Calendar, Leave requests, Salary Slips & NexaHub IT Support
- **Shared**
  - Role-filtered Notifications center, Mahabali Support Assistant chatbot (`/api/chat/analyze`), and Light/Dark theme toggle.

## Running Locally

1. **Start the backend server** from the repository root:

   ```powershell
   dotnet run --project MainLayer --launch-profile http
   ```

   This starts the API at `http://localhost:4000` (reachable from an Android Emulator at `http://10.0.2.2:4000/`).

2. **Open `android/` in Android Studio** (Ladybug or newer with **JDK 17** and **Android SDK Platform 35**), sync Gradle, and run on your emulator (`pixel_7_-_api_35`) or physical device.

3. **Physical phone on Wi-Fi**: Tap the **Settings (gear)** icon in the app's top bar and set the API Base URL to `http://<YOUR-PC-LAN-IP>:4000/`.
