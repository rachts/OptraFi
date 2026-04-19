<div align="center">
  <img src="public/optrafi-logo.png" alt="OptraFi Logo" width="120" />
  
  <h1 align="center">OptraFi</h1>
  <p align="center"><strong>A stealthy, minimalist, AI-powered personal finance vault.</strong></p>
  
  <p align="center">
    Built with Next.js 16 • MongoDB • TailwindCSS 4 • Recharts
  </p>
</div>

<br />

> OptraFi reimagines the personal finance dashboard. Inspired by the absolute minimalism of leading Web3 wallets like MetaMask, OptraFi abandons cluttered data grids for a hyper-focused, singular column layout strictly designed for edge-cases, mobile optimization, and instantaneous AI feedback.

## ✨ Features

- **Full-Stack Authenticated Vault:** End-to-end user authentication secured by `bcryptjs` algorithms and frictionless `jose` JWT cookies leveraging Edge APIs.
- **Strict Minimalist UX:** A strict `max-w-[420px]` container layout built on absolute structural precision imitating the purest wallet extensions.
- **Smart Planning Engine:**
  - **Dynamic Investment Tiers:** OptraFi calculates your monthly surplus on-the-fly, categorizing recommendations (e.g., Emergency funds for low-surplus, Index funds for high-surplus).
  - **Goal Tracker:** Set an ephemeral purchase goal (e.g., MacBook Pro) and OptraFi instantly compares your current trajectory against your delta.
- **Active AI Insights:** Highlights dynamic backend suggestions directly to the console based on live ledger tracking.
- **Responsive Spend Charts:** Sleek, muted, gradient-based trend-charts stripped of aggressive axes padding via `Recharts`.

## 🛠 Tech Stack

- **Frontend:** [Next.js 16](https://nextjs.org/) (App Directory)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/) (using native deep-zinc / neutral palettes)
- **UI Architecture:** [Shadcn / Radix Primitives](https://ui.shadcn.com/)
- **Charts:** [Recharts](https://recharts.org/)
- **Database:** [MongoDB](https://www.mongodb.com/) / [Mongoose](https://mongoosejs.com/)
- **Auth:** Custom Edge-friendly JWT mapping (`jose`)

## 🚀 Quick Start

Getting started with OptraFi is instantaneous.

### 1. Clone & Install
Ensure you have Node.js and a package manager (npm/pnpm/yarn) installed.
```bash
git clone https://github.com/yourusername/optrafi.git
cd optrafi
npm install
```

### 2. Configure Database
Create a `.env.local` file in the root directory and hook up your MongoDB cluster.
```env
# Local or Atlas connection string
MONGODB_URI="mongodb://localhost:27017/optrafi"
```

### 3. Initialize Vault
```bash
npm run dev
```
Navigate to `http://localhost:3000`. You will be automatically redirected to initialize your vault via `/register`.

---

## 🎨 Design Philosophy

Financial dashboards try to be everything for everyone. **OptraFi does not.** 
We chose to adopt the "Wallet-Extension" mindset:
- Deep dark aesthetics limit blue-light and screen-exhaustion.
- Information hierarchy flows exactly as you think: **Balance** ➔ **Action (+ Add)** ➔ **Visual Trend** ➔ **Analysis (AI / Planner)** ➔ **Ledger History**.

## 🤝 Contributing

Contributions are completely welcome! Whether it's adding new Edge features to the AI insight block or expanding the chart metrics, feel free to open a PR.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---
*Built by Senior Product Engineers.*
