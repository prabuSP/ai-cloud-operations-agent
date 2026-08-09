# CloudSentinel — AI Cloud Operations & SRE Agent Platform

> An autonomous, Gemini-powered Site Reliability Engineering (SRE) & Cloud Operations Platform designed to observe Google Cloud infrastructure, perform deep AI Root Cause Analysis (RCA), execute dry-run risk simulations, enforce human-in-the-loop governance, and automate incident post-mortems.

[![Repository](https://img.shields.io/badge/GitHub-prabuSP%2Fai--cloud--operations--agent-blue?logo=github)](https://github.com/prabuSP/ai-cloud-operations-agent)
[![Replit Ready](https://img.shields.io/badge/Replit-Configured-663399?logo=replit)](https://replit.com)
[![Gemini Powered](https://img.shields.io/badge/Gemini-3.6%20Flash-4285F4?logo=google)](https://deepmind.google/technologies/gemini/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)

---

## 🌟 Key Features

1. **Continuous GCP Observability & Topology Mapping**
   - Interactive dependency graph covering Google Cloud services: **Cloud Run**, **GKE Clusters**, **Cloud SQL**, **Compute Engine (MIGs)**, **Pub/Sub Queues**, and **HTTP Load Balancers**.
   - Real-time CPU, Memory, Latency (P99), Error Rate, and Active Connection metrics monitoring.

2. **Gemini 3.6 Flash AI Root Cause Analysis (RCA)**
   - Correlates Cloud Logging stack traces, Cloud Monitoring time-series anomalies, and Cloud Trace latency spikes.
   - Generates confidence scores, root trigger events, and step-by-step AI diagnostic reasoning chains.

3. **Remediation Workbench & AI Dry-Run Simulator**
   - Recommends structured remediation plans with `gcloud` CLI commands and Terraform IaC diffs.
   - Features an AI-powered Dry-Run Engine that evaluates blast radius, dependency impacts, and downtime risks before executing changes.

4. **Human-in-the-Loop SRE Governance**
   - Configurable governance modes: **Guarded Approval** (requires explicit human SRE authorization signoff) vs. **Auto-Healing Autonomous** (auto-executes safe, low-risk actions like container scaling).
   - Enforces risk-tier policies with max cost impact boundaries.

5. **AI SRE Copilot Chat Assistant**
   - Built-in conversational SRE assistant powered by Gemini to answer complex GCP infrastructure questions, diagnose latency, or write gcloud/kubectl commands on demand.

6. **Automated Markdown Post-Mortem Generator**
   - Generates production-ready Markdown incident post-mortems complete with executive summaries, root cause analyses, incident timelines, and preventative action items.

7. **Immutable Compliance Audit Journal**
   - Tamper-proof audit logging recording every AI investigation, human signoff, gcloud command execution, and post-verification check. Supports one-click JSON export.

---

## 🛠️ Technologies & Stack

### **Frontend**
- **Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS v4 (with `@tailwindcss/vite`)
- **Icons**: Lucide React
- **Animations**: Motion (`motion/react`)
- **Data Visualizations**: Recharts
- **Build Tool**: Vite 6

### **Backend & AI Engine**
- **Server**: Express.js running on Node.js 20+
- **TypeScript Runner**: `tsx` (development) & `esbuild` (production bundling into CommonJS)
- **AI SDK**: `@google/genai` TypeScript SDK utilizing the `gemini-3.6-flash` model with structured JSON Schema output enforcement

---

## 📁 Repository Structure

```
ai-cloud-operations-agent/
├── .env.example              # Environment variables template
├── .replit                   # Replit runner and deployment configuration
├── replit.nix                # Replit Nix package specifications (Node.js 20, esbuild, npm)
├── package.json              # Dependencies and build scripts
├── server.ts                 # Full-stack Express backend with Gemini API routes & Vite middleware
├── tsconfig.json             # TypeScript compiler settings
├── vite.config.ts            # Vite build configuration
├── index.html                # HTML entry point
├── metadata.json             # AI Studio applet metadata
└── src/
    ├── main.tsx              # React entry point
    ├── App.tsx               # Primary application container
    ├── types.ts              # Shared TypeScript interfaces & types
    ├── mockData.ts           # Initial GCP topology & incident dataset
    └── components/
        ├── Navbar.tsx                # Header bar with live status, mode toggle & copilot button
        ├── OverviewDashboard.tsx     # Telemetry metrics, workload topology & incident stream
        ├── WorkloadTopology.tsx      # Interactive GCP service dependency map
        ├── IncidentCard.tsx          # Incident preview card with severity & anomaly summary
        ├── IncidentDetailsModal.tsx  # Multi-tab workbench (RCA, Dry-Run, Execution, Post-Mortem)
        ├── GovernancePanel.tsx       # SRE policy controls & risk-tier rules
        ├── AuditLogView.tsx          # Compliance journal with JSON exporter
        └── CopilotDrawer.tsx         # Slide-out AI SRE Copilot chat interface
```

---

## 🚀 Setup & Installation Instructions

### Prerequisites
- **Node.js**: `v18.0.0` or higher (Node.js `v20.x` recommended)
- **npm**: `v9.x` or higher
- **Gemini API Key**: Obtain a free API key from [Google AI Studio](https://aistudio.google.com/)

---

### Option A: Local Development Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/prabuSP/ai-cloud-operations-agent.git
   cd ai-cloud-operations-agent
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the project root based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and enter your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   PORT=3000
   ```

4. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   The backend server and Vite frontend will start on `http://localhost:3000`.

5. **Build for Production**:
   ```bash
   npm run build
   ```
   This compiles the React frontend to `dist/` and bundles the Express backend into a single `dist/server.cjs` file using `esbuild`.

6. **Run Production Build**:
   ```bash
   npm start
   ```

---

### Option B: Deploying to Replit

This repository includes pre-built `.replit` and `replit.nix` configuration files for seamless 1-click deployment on Replit.

1. Go to [Replit](https://replit.com) and click **Create Repl** -> **Import from GitHub**.
2. Enter the repository URL:
   `https://github.com/prabuSP/ai-cloud-operations-agent`
3. In Replit, open the **Secrets** tool (Lock icon in the left panel) and add your environment variable:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: *Your Gemini API Key*
4. Click the **Run** button at the top of Replit. Replit will automatically:
   - Install dependencies via Nix environment (`replit.nix`)
   - Launch the development server using `npm run dev`
   - Serve the application on port 3000 mapped to Replit's web preview port.
5. To publish as a persistent Replit Deployment, select **Deploy** in Replit. Replit will execute `npm run build && npm run start` automatically based on the included `.replit` deployment spec.

---

## 🔑 Environment Variables Reference

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Yes** | Your Google Gemini API Key from Google AI Studio. Required for AI Root Cause Analysis, Dry-Run simulations, Copilot chat, and Post-Mortem generation. |
| `PORT` | Optional | Port for the Express server (defaults to `3000`). |
| `NODE_ENV` | Optional | Set to `production` when running in production build mode. |

---

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for details.
