# ReWearReality - A Virtual Try-On

![ReWearReality Demo](./demo.png)

> *A seamless, AI-powered virtual try-on experience for modern e-commerce.*

**ReWearReality** is a lightweight, high-performance web application that allows users to upload a photo of themselves and seamlessly overlay clothing, shoes, or accessories. Featuring automatic AI background removal, precise 2D manipulation controls, and secure serverless architecture.

---

## ✨ Key Features

### ✂️ Manual Image Cropping & Splitting
![Crop Feature Demo](./crop-demo.png)

Upload an accessory photo containing multiple items (like a pair of earrings) and use the built-in interactive **Cropper** tool to easily slice, split, and isolate exactly the piece you want to try on.

### ☁️ Secure Cloud Server Background Removal
![Cloud API Architecture](./cloud-demo.png)

Heavy AI models are not forced onto the user's browser. Instead, we offload the background removal to a robust **Cloud Server** using Vercel Serverless Functions (`/api/remove-bg.js`). This ensures:
- Lightning-fast load times.
- Zero client-side memory crashes.
- 100% secure API keys (hidden in Vercel Environment Variables, totally invisible to users).

### 📸 Instant Look Export
With a single click, users can capture their perfectly aligned outfit and instantly download it as a high-quality PNG using the built-in `html2canvas` renderer.

### 🎛️ Precision 2D Alignment
Drag and drop items directly with your mouse, or fine-tune the perspective using the integrated Scale, Rotate, and X/Y sliders for a flawless fit.

---

## 🛠️ Technology Stack

*   **Frontend Core:** HTML5, CSS3, Vanilla JavaScript (ES6+)
*   **Backend Proxy:** Node.js (Vercel Serverless Functions)
*   **AI Engine:** Remove.bg API (Semantic Segmentation)
*   **Image Libraries:** `Cropper.js`, `html2canvas`
*   **Design:** Custom brutalist theme (Pink, Black, White) with Google Fonts (`Outfit`)

## 🚀 Getting Started Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/tanishkaaram/virtual-tryon.git
   cd virtual-tryon
   ```

2. **Setup your AI API Key:**
   - Go to [remove.bg/api](https://www.remove.bg/api) and get a free API key.
   - Create a file named `.env` in the root folder (this file is Git-ignored for security).
   - Add your key: `REMOVE_BG_API_KEY=your_api_key_here`

3. **Run the project:**
   Because this uses Vercel Serverless functions, you should use the Vercel CLI to run it locally:
   ```bash
   npm i -g vercel
   vercel dev
   ```

## 🛑 Copyright & Usage Restriction

**© 2026 Tanishka R (ReWearReality). All Rights Reserved.**

This repository and its source code are provided for **portfolio evaluation and recruiter review ONLY**. 

You are strictly prohibited from copying, cloning, modifying, distributing, or hosting this application (in whole or in part) for personal, educational, or commercial use without explicit written permission from the author.
