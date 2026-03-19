# Time Tracker Chrome Extension

## Features
- Auto-tracks time spent on websites (30s intervals)
- Backend sync (SQLite via localhost:3000)
- Live popup stats + export JSON
- Weekly productivity report

## Quick Start

### 1. Backend Server
```
Double-click run-backend.bat
```
OR Manual:
```
cd time-tracker-extension/backend
npm install  (already done)
node server.js
```
✅ Server: http://localhost:3000

### 2. Chrome Extension
1. chrome://extensions/
2. 🔛 Developer mode
3. "Load unpacked" → `time-tracker-extension/`
4. 📌 Pin to toolbar

### 3. Test
- Browse sites 1-2 min
- Click extension icon → see time in mins
- "Weekly Report" → last 7 days total
- "Export Data" → copy JSON

## Backend APIs
```
GET  /api/time/:site    → Get site data
POST /api/time/:site    → Update (auto-synced)
```

## Reload Changes
- Background/Popup: Ctrl+R on chrome://extensions/
- Backend: Ctrl+C → rerun `node server.js`

**Productivity unlocked! 🚀**
