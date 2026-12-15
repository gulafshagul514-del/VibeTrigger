# VibeTrigger
AI-based touchless shortcut activation using gesture hold-time recognition.

## Overview
VibeTrigger is a browser-based prototype that recognises four hand gestures with MediaPipe Gesture Recognizer. A user chooses a hold duration (1–5 seconds). When the same supported gesture remains recognised for the selected duration, the page displays **Shortcut Activated!**

## Supported gestures
- `Thumb_Up` — Thumbs Up
- `Victory` — Peace Sign
- `Open_Palm` — Open Palm
- `Closed_Fist` — Closed Fist

## Technologies
- HTML5 and CSS3
- JavaScript ES modules
- MediaPipe Tasks Vision 0.10.14 (loaded from jsDelivr CDN)
- Browser camera API (`navigator.mediaDevices.getUserMedia`)
- Netlify-compatible static hosting

## Run locally
1. Download or clone this repository.
2. Open the folder in a code editor.
3. Serve the files through a local web server (camera access generally requires HTTPS or localhost).
4. Open the page and allow camera permission.
5. Press **Start camera**, select a hold duration, and try a gesture.

A simple option is the VS Code Live Server extension. You can also run `python -m http.server 8000` and open `http://localhost:8000`.

## Important scope note
This version demonstrates activation inside the webpage only. It does **not** send operating-system keyboard shortcuts or control other desktop applications. That would require a separate native desktop component and appropriate permissions.

## Project files
- `index.html` — page structure
- `style.css` — responsive user interface
- `script.js` — camera setup, MediaPipe recognition, hold timer, and activation feedback

## Privacy and requirements
The browser asks for camera permission. Video frames are processed in the browser by the MediaPipe task; the app does not include a custom server or database. Internet access is required to load the MediaPipe library and model from their hosted URLs.

## Deployment
The project can be deployed as a static site on Netlify or GitHub Pages. Configure the publish directory as the repository root.
