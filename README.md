# 🩺 Diabetes Buddy

> A production-ready diabetes management app built with React Native + Expo + TypeScript

[![Expo SDK](https://img.shields.io/badge/Expo-51+-blue.svg)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-10.x-orange.svg)](https://firebase.google.com/)

---

## ✨ Features

| Feature | Status |
|---------|--------|
| 🔐 Email & Google Authentication | ✅ |
| 📊 Real-time Dashboard | ✅ |
| 🩸 Glucose Logging (Add/Edit/Delete) | ✅ |
| 💉 Insulin Tracking | ✅ |
| 🍽️ Food/Macro Tracking | ✅ |
| 💧 Water Intake | ✅ |
| 🔔 Local Push Notifications | ✅ |
| 📈 Charts & Analytics | ✅ |
| 📄 Reports & CSV Export | ✅ |
| 🧠 AI Health Insights | ✅ |
| 🔑 Biometric Login | ✅ |
| 🌐 Offline-First Architecture | ✅ |
| ☁️ Firebase Sync | ✅ |
| 🔒 Encrypted Storage | ✅ |

---

## 🚀 Step-by-Step Setup Guide (For Beginners)

### Step 1: Install Prerequisites

#### 1.1 Node.js
Download and install Node.js from: https://nodejs.org
- Choose the **LTS** version
- Verify: Open PowerShell and type `node --version`

#### 1.2 Git
Download from: https://git-scm.com/download/win
- Verify: `git --version`

#### 1.3 Java Development Kit (JDK 17)
Required for building Android apps.
- Download from: https://adoptium.net/
- Choose **JDK 17** (LTS)
- After installing, add to PATH:
  ```
  JAVA_HOME = C:\Program Files\Eclipse Adoptium\jdk-17.x.x.x-hotspot
  PATH += %JAVA_HOME%\bin
  ```

#### 1.4 Android Studio
Download from: https://developer.android.com/studio
- Install with **Android SDK** (API 34 recommended)
- Set ANDROID_HOME environment variable:
  ```
  ANDROID_HOME = C:\Users\<YourName>\AppData\Local\Android\Sdk
  PATH += %ANDROID_HOME%\platform-tools
  PATH += %ANDROID_HOME%\tools
  ```

#### 1.5 Expo Go App (for quick testing)
Install **Expo Go** from Google Play Store on your Android device.

---

### Step 2: Set Up Firebase

#### 2.1 Create Firebase Project
1. Go to https://console.firebase.google.com
2. Click **"Add project"**
3. Name it: `DiabetesBuddy`
4. Disable Google Analytics (optional)
5. Click **"Create project"**

#### 2.2 Enable Authentication
1. In Firebase Console → **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. Enable **Google** (optional)

#### 2.3 Create Firestore Database
1. Firebase Console → **Firestore Database** → **Create database**
2. Choose **"Start in test mode"** (for development)
3. Select region closest to you

#### 2.4 Deploy Security Rules
1. Open Firebase Console → Firestore → **Rules**
2. Copy contents of `firestore.rules` file
3. Paste and click **"Publish"**

#### 2.5 Get Firebase Config
1. Firebase Console → Project Settings (gear icon)
2. Under **"Your apps"**, click **"Add app"** → **Android** icon
3. Android package name: `com.diabetesbuddy.app`
4. Download `google-services.json`
5. Place it in the `DiabetesBuddy/` root folder

#### 2.6 Get Web Config (for JS SDK)
1. Firebase Console → Project Settings → **"Add app"** → **Web** (</>) icon
2. Copy the `firebaseConfig` values

---

### Step 3: Configure Environment

1. Copy the example env file:
   ```powershell
   Copy-Item .env.example .env
   ```

2. Open `.env` in any text editor (Notepad, VS Code)
3. Fill in your Firebase values from Step 2.6:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXX
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=diabetesbuddy-xxxxx.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=diabetesbuddy-xxxxx
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=diabetesbuddy-xxxxx.appspot.com
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
   EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789012:android:abcdef123456
   ```

---

### Step 4: Install Project Dependencies

Open PowerShell in the `DiabetesBuddy` folder and run:

```powershell
npm install
```

This will install all required packages.

---

### Step 5: Run the App

#### Option A: On Your Phone (Expo Go — Easiest!)
1. Make sure your phone and PC are on the **same WiFi**
2. Install **Expo Go** from Google Play
3. Run:
   ```powershell
   npx expo start
   ```
4. Scan the QR code with Expo Go app

#### Option B: Android Emulator
1. Open Android Studio → **Device Manager** → Create Virtual Device
2. Choose **Pixel 8** → API 34
3. Start the emulator
4. Run:
   ```powershell
   npx expo start --android
   ```

#### Option C: Physical Android Device (USB)
1. Enable **Developer Options** on your phone:
   - Settings → About Phone → Tap **"Build Number"** 7 times
2. Enable **USB Debugging** in Developer Options
3. Connect phone via USB
4. Run:
   ```powershell
   npx expo start --android
   ```

---

### Step 6: Build for Production (APK)

#### Install EAS CLI
```powershell
npm install -g eas-cli
eas login
```

#### Configure Build
```powershell
eas build:configure
```

#### Build APK (for testing/sharing)
```powershell
eas build --platform android --profile preview
```

#### Build AAB (for Google Play Store)
```powershell
eas build --platform android --profile production
```

#### Download APK
After build completes (~10-15 min), EAS will give you a download link.

---

### Step 7: Publish to Google Play Store

1. **Create Google Play Developer Account**: https://play.google.com/console
   - One-time fee: $25 USD
2. **Create your app** in Play Console
3. **Upload your AAB** file from Step 6
4. Fill in: Description, screenshots, privacy policy
5. **Submit for review** (takes 1-3 days for new apps)

---

## 📁 Project Structure

```
DiabetesBuddy/
├── app/                          # Expo Router screens
│   ├── _layout.tsx               # Root layout (auth guard)
│   ├── (auth)/                   # Authentication screens
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   └── (tabs)/                   # Main app tabs
│       ├── _layout.tsx           # Tab bar configuration
│       ├── index.tsx             # Dashboard
│       ├── glucose.tsx           # Glucose tracking
│       ├── insulin.tsx           # Insulin tracking
│       ├── food.tsx              # Food tracking
│       └── reports.tsx          # Reports & insights
├── src/
│   ├── components/               # Reusable UI components
│   │   ├── cards.tsx             # StatCard, GlucoseCard, etc.
│   │   └── ui.tsx                # Button, Input, Badge, etc.
│   ├── screens/                  # Screen logic components
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── GlucoseScreen.tsx
│   │   ├── InsulinScreen.tsx
│   │   ├── FoodScreen.tsx
│   │   └── ReportsScreen.tsx
│   ├── firebase/                 # Firebase integration
│   │   ├── config.ts             # Firebase initialization
│   │   ├── auth.ts               # Authentication service
│   │   └── firestore.ts          # Database operations
│   ├── store/                    # Zustand state management
│   │   └── index.ts
│   ├── services/
│   │   └── analytics.ts          # Health insights engine
│   ├── charts/                   # Chart components
│   │   └── index.tsx
│   ├── notifications/            # Push notifications
│   │   └── index.ts
│   ├── theme/                    # Design system
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   └── index.ts
│   └── utils/                    # Helper functions
│       ├── constants.ts
│       ├── helpers.ts
│       └── types.ts
├── assets/                       # Images, icons
├── .env.example                  # Environment variables template
├── .env                          # Your actual env (not in git)
├── app.json                      # Expo configuration
├── firestore.rules               # Firebase security rules
└── package.json
```

---

## 🛡️ Security Features

- Firebase security rules prevent any user from accessing another user's data
- Environment variables keep Firebase config out of source code
- `expo-secure-store` for sensitive token storage
- No sensitive data logged to console
- Session managed by Firebase Auth with auto-refresh

---

## 📊 Glucose Color Reference

| Range | Status | Color |
|-------|--------|-------|
| < 54 mg/dL | Critical Low | 🔴 Dark Red |
| 54–70 mg/dL | Low | 🔴 Red |
| 70–180 mg/dL | Normal | 🟢 Green |
| 180–250 mg/dL | High | 🟡 Amber |
| > 250 mg/dL | Very High | 🔴 Dark Red |

---

## 🔔 Notification Schedule

| Type | Default Interval |
|------|-----------------|
| Glucose Check | Every 3 hours |
| Water Reminder | Every 2 hours |
| Insulin (Morning) | 8:00 AM |
| Insulin (Evening) | 8:00 PM |

All reminders can be customized or disabled in Settings.

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `expo-router` | File-based navigation |
| `zustand` | State management |
| `@tanstack/react-query` | Data fetching & caching |
| `react-hook-form` + `zod` | Forms & validation |
| `firebase` | Auth & database |
| `expo-notifications` | Push notifications |
| `expo-local-authentication` | Biometric login |
| `expo-secure-store` | Encrypted storage |
| `@react-native-async-storage/async-storage` | Offline persistence |
| `uuid` | Unique IDs for offline records |

---

## 🤝 Contributing

This is a production-ready starter. Feel free to extend it with:
- CGM device integration (Dexcom, Libre API)
- Apple Health / Google Fit sync
- AI chatbot assistant
- Doctor portal dashboard
- Family monitoring access

---

## 📄 License

MIT License — Free for personal and commercial use.

---

*Built with ❤️ for better diabetes management*
