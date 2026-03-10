# 🌾 KhetAI — AI Crop Disease Detector

> Upload a photo of a crop leaf → Get instant AI-powered disease diagnosis in your language.

Built with **Node.js + Express** backend and **Google Gemini AI** for image analysis.

---

## 📁 Project Structure

```
crop-disease-detector/
│
├── frontend/                   ← All user interface files
│   ├── index.html              ← Main webpage (structure)
│   ├── style.css               ← Visual styling
│   └── script.js               ← Frontend logic (JS)
│
├── backend/                    ← Server-side code
│   ├── server.js               ← Express server + Gemini API calls
│   ├── package.json            ← Project dependencies list
│   ├── .env                    ← 🔒 Your secret API key (never share!)
│   └── uploads/                ← Temp folder (auto-created, auto-deleted)
│
└── README.md                   ← This file
```

---

## ✅ Features

- 📸 Drag & drop OR browse to upload crop leaf photos
- 🌐 Results in 15+ languages (Hindi, Telugu, Tamil, English, and more)
- 🤖 Powered by Google Gemini 1.5 Flash AI
- 🌾 Detects diseases in: Rice, Wheat, Tomato, Potato, Maize, Cotton
- 📱 Fully mobile responsive
- ⚡ Fast analysis with progress indicators

---

## 🚀 Step-by-Step Setup Guide

### STEP 1: Install Node.js

Node.js lets you run JavaScript on your computer (outside a browser).

1. Go to: **https://nodejs.org**
2. Download the **LTS version** (it says "Recommended for most users")
3. Run the installer — just click Next, Next, Install
4. Verify installation by opening your terminal/command prompt and typing:
   ```
   node --version
   ```
   You should see something like: `v20.11.0`

> **Windows users:** Search for "Command Prompt" or "PowerShell" in Start Menu
> **Mac users:** Search for "Terminal" in Spotlight (Cmd + Space)
> **Linux users:** Open your terminal app

---

### STEP 2: Download This Project

If you got this as a ZIP file:
1. Unzip the folder to a location you remember (e.g., Desktop)

If using Git:
```bash
git clone https://github.com/your-username/crop-disease-detector.git
```

---

### STEP 3: Get a Free Google Gemini API Key

The AI analysis is powered by Google Gemini — you need a free API key.

1. Go to: **https://aistudio.google.com/app/apikey**
2. Sign in with your **Google account** (Gmail works)
3. Click **"Create API Key"**
4. Click **"Create API key in new project"**
5. **Copy** the key that appears (it looks like: `AIzaSyABCDEF123456...`)

> ⚠️ Keep this key secret! Don't share it with anyone.

---

### STEP 4: Add Your API Key to the Project

1. Open the `backend/` folder
2. Find the file named `.env`
3. Open it with any text editor (Notepad, VS Code, etc.)
4. Replace `YOUR_API_KEY_HERE` with your actual API key:

```
GEMINI_API_KEY=AIzaSyABCDEF123456your_actual_key_here
PORT=3000
```

5. Save the file.

---

### STEP 5: Install Project Dependencies

Dependencies are packages (small programs) our project needs to work.

1. Open your terminal
2. Navigate to the `backend/` folder:
   ```bash
   # On Windows:
   cd C:\Users\YourName\Desktop\crop-disease-detector\backend

   # On Mac/Linux:
   cd ~/Desktop/crop-disease-detector/backend
   ```
3. Install all dependencies:
   ```bash
   npm install
   ```
   This reads `package.json` and downloads everything needed.
   Wait for it to finish (it takes 30-60 seconds the first time).

---

### STEP 6: Run the Project

Start the server with:
```bash
npm start
```

You should see:
```
🌿 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌾  KhetAI — Crop Disease Detector
🌿 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Server running at: http://localhost:3000
🔑 Gemini API Key:    ✓ Found
```

---

### STEP 7: Open the App

Open your web browser and go to:
```
http://localhost:3000
```

🎉 The app should open! Try uploading a crop leaf photo.

---

## 🔄 Development Mode (Auto-restart)

During development, use `nodemon` so the server restarts automatically when you edit files:
```bash
npm run dev
```

---

## 🌐 Supported Languages

| Language  | Native Name | Language  | Native Name |
|-----------|-------------|-----------|-------------|
| English   | English     | Bengali   | বাংলা       |
| Hindi     | हिंदी       | Punjabi   | ਪੰਜਾਬੀ     |
| Telugu    | తెలుగు      | Gujarati  | ગુજરાતી    |
| Tamil     | தமிழ்      | Urdu      | اردو        |
| Kannada   | ಕನ್ನಡ      | Spanish   | Español     |
| Malayalam | മലയാളം     | French    | Français    |
| Marathi   | मराठी       | Swahili   | Kiswahili   |

---

## 🌾 Supported Crops

The AI can detect diseases in:
- 🌾 **Rice** — Blast, Brown Spot, Bacterial Leaf Blight
- 🌾 **Wheat** — Rust, Smut, Powdery Mildew
- 🍅 **Tomato** — Late Blight, Leaf Curl, Fusarium Wilt
- 🥔 **Potato** — Early/Late Blight, Black Scurf
- 🌽 **Maize** — Grey Leaf Spot, Common Rust, Northern Blight
- 🌿 **Cotton** — Alternaria Leaf Spot, Root Rot

---

## 🛠️ Troubleshooting

### "Cannot connect to server"
→ Make sure you ran `npm start` in the `backend/` folder
→ Check that nothing else is using port 3000

### "Invalid API key"
→ Double-check your `.env` file — the key should have no spaces or quotes

### "API quota exceeded"
→ The free Gemini tier has limits. Wait a few minutes and try again.

### Server crashes on start
→ Make sure you ran `npm install` first
→ Make sure your `.env` file exists and has the API key

---

## 📦 Packages Used

| Package | Purpose |
|---------|---------|
| `express` | Web server framework |
| `multer` | Handle image file uploads |
| `cors` | Allow frontend-backend communication |
| `dotenv` | Load API key from .env file |
| `@google/generative-ai` | Official Gemini AI SDK |
| `nodemon` | Auto-restart server during development |

---

## ⚠️ Important Notes

1. **This is for educational purposes.** Always verify AI results with a certified agricultural expert.
2. **Keep your `.env` file secret.** Never upload it to GitHub.
3. **Add `.env` to `.gitignore`** if you use version control.
4. **Internet required** — the app needs to reach Google's Gemini servers.

---

## 🤝 Need Help?

If something doesn't work:
1. Read the error message carefully
2. Check the Troubleshooting section above
3. Make sure all steps were followed in order

Happy farming! 🌱
