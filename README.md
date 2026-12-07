# MindfulBreak — Emotional Wellness Companion

A lightweight, gentle, and private browser extension that helps users take mindful pauses, reflect, and reset during busy or demanding days.

---

## 🌿 Brand & Design System

MindfulBreak uses an original calming color palette and organic visual motif:
- **Sage green:** `#8BAE92` (Accents, peaceful organic highlights)
- **Soft cream:** `#FFF9F0` (Warm, non-glare background canvas)
- **Deep forest green:** `#294B3A` (Primary buttons, strong headers, contrast text)
- **Pale mint:** `#E6F0E8` (Card surfaces, soft pills, breathing arena)
- **Warm terracotta:** `#D88970` (Subtle energy accent, prompt badges, active tabs)

---

## ✨ Features

1. **Daily Mood Check-in**
   - Options: Calm, Okay, Stressed, Overwhelmed, Tired, Sad.
   - Non-judgmental, compassionate guidance tailored to each mood state.
   - Direct link to take a gentle pause or reset.

2. **One-Minute Reset (Guided Breathing)**
   - 60-second guided breathing cycle (Inhale, Hold, Exhale, Pause).
   - Animated visual expansion circle matching breath phases.
   - Linear progress indicator and active countdown.
   - Full user control: Start, Pause, Resume, Restart, and Skip anytime.

3. **Private Thought Journal**
   - Safe writing canvas to record notes or release mind clutter.
   - Stored strictly on device via `chrome.storage.local`.
   - Clear individual note deletion and full bulk deletion with confirmation modal.
   - Transparent data storage explanation.

4. **Daily Reflection Prompts**
   - 10 locally packaged, original thoughtful questions.
   - Rotates offline without any third-party or network dependency.

5. **Everyday Wellbeing Ideas**
   - Grounding micro-actions: changing scenery, mindful hydration, releasing physical tension, reaching out to someone trusted.
   - Non-clinical, supportive guidance.

6. **Settings & Reset Controls**
   - Clear active mood selection.
   - Clear all journal entries with a modal dialog confirmation.
   - Quick one-click return to home screen.

---

## 🔒 Privacy & Security

- **100% Offline Functional:** Runs completely from local files.
- **Zero Remote Tracking:** No analytics, no ads, no remote API calls.
- **Minimum Permissions:** Requests only `"storage"` for `chrome.storage.local`.
- **Non-Clinical:** Transparent care disclaimer stating that the tool is an everyday mindfulness companion and not a substitute for professional mental healthcare.

---

## 📦 Project Structure

```
mindfulbreak-extension/
├── icons/
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
├── manifest.json              # Chrome / Edge Manifest V3
├── manifest.firefox.json      # Firefox compatible Manifest V2
├── popup.html                 # Main popup user interface
├── popup.css                  # Custom styling with brand palette
├── popup.js                   # Extension application logic
├── reflections.json           # Local collection of reflection prompts
├── PRIVACY.md                 # Full privacy policy
└── README.md                  # Project overview & documentation
```

---

## 🚀 How to Install & Test Locally

### In Google Chrome or Microsoft Edge (Manifest V3)
1. Open Chrome or Edge.
2. Navigate to `chrome://extensions` or `edge://extensions`.
3. Enable **Developer mode** toggle in the top-right corner.
4. Click **Load unpacked**.
5. Select the `mindfulbreak-extension` folder:
   `d:\laragon\www\AINt foundation\mindfulbreak-extension`
6. Click the MindfulBreak icon in the browser toolbar to open the extension popup.

### In Mozilla Firefox (Manifest V2)
1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select `manifest.firefox.json` (or temporarily rename it to `manifest.json` for testing).
4. Test the popup interface and features.
