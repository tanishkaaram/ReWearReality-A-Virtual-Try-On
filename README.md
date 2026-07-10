# ReWearReality - Virtual Try-On

![ReWearReality Demo](./demo.png)
> *A seamless, AI-powered virtual try-on experience for modern e-commerce.*

**ReWearReality** is a lightweight, high-performance web application that allows users to upload a photo of themselves and seamlessly overlay clothing, shoes, or accessories. Featuring automatic AI background removal and precise 2D manipulation controls.

## ✨ Features

*   **🤖 AI Background Removal:** Automatically isolates clothing and accessories from complex backgrounds using cloud-based AI.
*   **🔒 Secure Serverless Architecture:** API keys are hidden securely in the backend using Vercel Serverless Functions.
*   **🖱️ Intuitive Drag & Drop:** Move items freely across the canvas with your mouse or touch.
*   **🎛️ Precision Controls:** Fine-tune the placement with Scale, Rotate, and X/Y axis sliders.
*   **✂️ Built-in Cropper:** Upload a pair of earrings and use the built-in split tool to isolate just one.
*   **📸 Export:** Instantly capture and download your composed look as a PNG.

## 🛠️ Technology Stack

*   **Frontend:** HTML5, CSS3, Vanilla JavaScript
*   **Backend:** Node.js (Vercel Serverless Functions)
*   **AI API:** Remove.bg
*   **Libraries:** Cropper.js (Image Splitting), html2canvas (Image Export)
*   **Hosting:** Vercel

## 🚀 Getting Started Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/tanishkaaram/virtual-tryon.git
   cd virtual-tryon
   ```

2. **Setup your AI API Key:**
   - Go to [remove.bg/api](https://www.remove.bg/api) and get a free API key.
   - Create a file named `.env` in the root folder.
   - Add your key: `REMOVE_BG_API_KEY=your_api_key_here`

3. **Run the project:**
   Because this uses Vercel Serverless functions, you should use the Vercel CLI to run it locally:
   ```bash
   npm i -g vercel
   vercel dev
   ```

## 📝 License
This project was built for educational and portfolio purposes.
