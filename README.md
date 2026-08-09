📦 Inbox2Order AI

Transform customer conversations into structured orders using AI.

<p align="center">
  <img src="https://img.shields.io/badge/status-hackathon-orange?style=for-the-badge" alt="Hackathon Project">
  <img src="https://img.shields.io/badge/framework-react-blue?style=for-the-badge&logo=react">
  <img src="https://img.shields.io/badge/AI-NLP-green?style=for-the-badge&logo=openai">
  <img src="https://img.shields.io/badge/deployed-live-success?style=for-the-badge" alt="Live Demo">
</p>

<p align="center">
  <img src="https://your-image-hosting.com/inbox2order-banner.svg" alt="Inbox2Order AI Banner" width="600">
</p>

---

🚀 Problem

Small businesses receive hundreds of customer orders through WhatsApp, Instagram, SMS, and email every day.

Common headaches:

· Manual order entry eats up hours
· Customer details get lost or misread
· Juggling multiple inboxes is chaotic
· Tracking orders becomes a nightmare

Inbox2Order AI fixes this by turning messy conversations into clean, structured orders in seconds.

---

✨ Features

<table>
  <tr>
    <td width="50%">
      <h3>🤖 AI Order Extraction</h3>
      <p>Paste any customer message – AI automatically extracts customer name, products, quantity, delivery address, payment method, and order details.</p>
    </td>
    <td width="50%">
      <h3>📋 Order Management Dashboard</h3>
      <p>View, filter, and track all orders in one place. Real-time status updates, customer details, and activity log.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>📦 Inventory Management</h3>
      <p>Manage your product catalog, stock levels, and get ready for incoming orders automatically.</p>
    </td>
    <td>
      <h3>📊 Business Dashboard</h3>
      <p>At-a-glance metrics: recent orders, sales trends, statistics, and performance insights.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>👤 User Profile & Settings</h3>
      <p>Customise your account, preferences, and app behaviour to match your workflow.</p>
    </td>
    <td>
      <h3>🌐 Multi‑channel Ready</h3>
      <p>Works with WhatsApp, Instagram, SMS, Email – unify your order intake.</p>
    </td>
  </tr>
</table>

---

🧠 How It Works

```mermaid
flowchart LR
    A[💬 Customer Message] --> B[🧠 AI Understanding Engine]
    B --> C[📋 Information Extraction]
    C --> D[📦 Structured Order]
    D --> E[📊 Order Dashboard]
```

Real‑world example:

Input:
"Hi, I want 2 black shirts. Deliver to Dhaka tomorrow. Payment by cash."

AI Output:
✅ Product: Black Shirt
✅ Quantity: 2
✅ Delivery: Dhaka
✅ Payment: Cash on Delivery

---

🏗️ Architecture

```mermaid
graph TD
    UI[🖥️ React Frontend] --> API[⚡ AI Processing Layer]
    API --> NLP[🧠 NLP Engine]
    API --> DB[(📦 Database)]
    NLP --> Order[📑 Structured Order]
    Order --> DB
    UI --> Dash[📊 Management Dashboard]
    Dash --> DB
```

---

🛠️ Tech Stack

Frontend AI / Backend Tools
React ⚛️ Natural Language Processing (NLP) 🧠 Vite ⚡
TypeScript 📝 AI-based information extraction 🤖 Responsive Design 📱
Modern CSS 🎨 Structured data generation 🔄 GitHub Actions 🚀

---

📂 Project Structure

```
inbox2order-ai/
├── public/
├── src/
│   ├── components/    → Reusable UI components
│   ├── pages/         → Application pages
│   ├── services/      → API & AI service layer
│   ├── hooks/         → Custom React hooks
│   ├── utils/         → Helper functions
│   └── assets/        → Images, icons, styles
├── package.json
├── vite.config.ts
└── README.md
```

---

⚙️ Installation

```bash
# Clone the magic
git clone https://github.com/zahid397/inbox2order-ai.git

# Enter the project
cd inbox2order-ai

# Install dependencies
npm install

# Fire up the dev server
npm run dev

# Build for production
npm run build
```

---

🎯 Use Cases

<div align="center">
  <table>
    <tr>
      <td>🛒 Facebook Sellers</td>
      <td>🍔 Restaurants</td>
      <td>🏪 Small Businesses</td>
    </tr>
    <tr>
      <td>📦 E‑commerce Stores</td>
      <td>📱 Social Media Shops</td>
      <td>🚚 Delivery Services</td>
    </tr>
  </table>
</div>

---

🔮 Future Roadmap

```mermaid
gantt
    title Inbox2Order AI – Product Journey
    dateFormat  YYYY-MM
    section Phase 1
    WhatsApp Business API   :2026-01, 2m
    Instagram DM integration :2026-02, 2m
    Email order processing    :2026-03, 1m
    section Phase 2
    AI customer replies        :2026-04, 2m
    Auto order confirmation    :2026-05, 1m
    Smart recommendations      :2026-06, 1m
    section Phase 3
    Inventory sync             :2026-07, 1m
    Payment integration        :2026-07, 1m
    CRM integration            :2026-08, 1m
```

---

🌟 Why Inbox2Order AI?

Traditional order management means humans reading every single message.

Inbox2Order AI lets you:

· ✅ Save hours of manual work
· ✅ Eliminate human error
· ✅ Process more orders faster
· ✅ Automate repetitive drudgery

---

🎥 Live Demo

<p align="center">
  <a href="https://dm88c2cag7prnua8jd1tpcmvw.nativelyai.app/" target="_blank">
    <img src="https://img.shields.io/badge/LIVE_DEMO-Click_Here-brightgreen?style=for-the-badge&logo=vercel" alt="Live Demo">
  </a>
</p>

---

👨‍💻 Team

Built with 💜 for Hackathon Competition 🚀
Developer: Zahid397

---

📄 License

This project is created for demonstration and innovation purposes.

---

<p align="center">
  <img src="https://raw.githubusercontent.com/zahid397/inbox2order-ai/main/public/footer-wave.svg" width="100%">
</p>

[!NOTE]
This is a hackathon project.
How quickly can you transform a valuable idea into a functional product that real users can experience?
This app goes beyond a landing page – it delivers a complete AI‑powered workflow.

---

🎨 Meta Diagram (System Overview)

```mermaid
mindmap
  root((Inbox2Order AI))
    User
      :WhatsApp
      :Instagram
      :SMS
      :Email
    AI Engine
      NLP Understanding
      Entity Extraction
      Order Structuring
    Management
      Order Dashboard
      Inventory
      Analytics
    Infrastructure
      React Frontend
      Vite Build
      Cloud Deployment
```

---

🔄 Animated Process (Sequence)

```mermaid
sequenceDiagram
    participant User
    participant App
    participant AI as AI Engine
    participant DB

    User->>App: Pastes customer message
    App->>AI: Send raw text
    AI->>AI: NLP Processing
    AI->>AI: Extract product, qty, address, payment
    AI->>App: Return structured order JSON
    App->>DB: Save order
    App->>User: Display order in dashboard
```

---

<div align="center">
  <sub>Built with passion, caffeine, and a whole lot of AI 🤖</sub>
</div>
```
