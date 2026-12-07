# RewearReality: Virtual Try-On - Interview Guide

This document is designed to help you confidently explain the **RewearReality** project during technical interviews. It breaks down the architecture, the technology stack, and the specific engineering decisions made to solve complex problems.

---

## 1. Project Overview
**RewearReality** is a web-based Virtual Try-On application. It allows users to upload a base photo (a picture of themselves) and an accessory/clothing item (like a dress or earrings). The application uses Artificial Intelligence to instantly remove the background of the accessory, and provides a full suite of manual controls (drag-and-drop, scaling, rotating, cropping) to perfectly align the item onto the base photo.

## 2. Technology Stack
This project was intentionally built using a lightweight, dependency-free frontend to ensure maximum performance, coupled with a serverless backend for secure API communication.

*   **Frontend Core:** HTML5, CSS3, Vanilla JavaScript (ES6+).
*   **Styling:** Custom CSS (Flexbox, Grid) featuring a modern, brutalist aesthetic (Pink, Black, White).
*   **Backend / Deployment:** Vercel (Static Hosting + Node.js Serverless Functions).
*   **AI Integration:** Remove.bg API (Semantic Background Removal).
*   **Libraries (CDN):**
    *   `Cropper.js`: Used for the manual image splitting/cropping feature.
    *   `html2canvas`: Used for rendering the composed DOM elements into a downloadable PNG.

---

## 3. Core Features & Technical Implementation

### A. AI Background Removal (The Security Challenge)
*   **The Problem:** Removing complex backgrounds (like curtains or hands) requires a heavy Machine Learning model. Running a 40MB+ model directly in the browser (client-side) causes slow load times and memory crashes for end-users.
*   **The Solution:** We offloaded the heavy lifting to the cloud using the `remove.bg` API.
*   **The Security Fix:** To prevent users from stealing our private API key from the frontend JavaScript, we implemented a **Vercel Serverless Function** (`/api/remove-bg.js`). The frontend sends the image to our secure Vercel backend, which attaches the hidden API key (stored in Environment Variables) and communicates with the AI server securely.

### B. Drag-and-Drop & Transform System
*   **The Implementation:** We built a custom 2D transform engine using Vanilla JavaScript. The system tracks state variables (`currentX`, `currentY`, `currentScale`, `currentRotation`).
*   **Interactivity:** We used `mousedown`, `mousemove`, and `mouseup` event listeners on the image to calculate cursor delta and update the CSS `transform: translate() scale() rotate()` properties in real-time. We also synchronized these variables with HTML range sliders for precision control.

### C. Image Cropping (Splitting Items)
*   **The Problem:** Users often upload an image containing multiple items (e.g., a pair of earrings), but only want to place one of them.
*   **The Solution:** Integrated `Cropper.js`. Because our images are dynamically transformed (scaled/rotated), applying a cropper directly to the live image breaks the CSS layout. We solved this by architecting a **Modal Overlay**. The image is temporarily passed to a clean modal window for cropping, and the resulting Canvas data is fed back into the main try-on area.

### D. DOM to Image Compilation (Download Feature)
*   **The Implementation:** To allow users to download their final look, we utilized `html2canvas`. This library parses the DOM (including our absolute positioning and CSS transforms) and draws it onto an HTML5 `<canvas>`, which is then converted to a Base64 Data URL and triggered as a file download.

---

## 4. Potential Interview Talking Points
If the interviewer asks about your challenges, mention:
> *"One of the biggest challenges was handling the API key securely without forcing users to sign up for their own keys. Since this is a static frontend project, I had to architect a Node.js Serverless Function on Vercel to act as a secure proxy for the AI background removal API."*

> *"Another interesting UI challenge was the drag-and-drop mechanics. I had to ensure that manual mouse dragging and the precision HTML sliders were perfectly synchronized, updating the same underlying state variables so the CSS transforms never fell out of sync."*
