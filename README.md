## AI Restaurant Voice & Order Assistant  
**Enterprise-grade, voice-first restaurant automation with real-time operations control and stateful AI orchestration.**

A production-oriented platform that enables customers to place orders, ask menu questions, and submit complaints through natural, low-latency voice or text—while operators manage the AI experience through a live, glassmorphic dashboard. The system is architected around **LangGraph** as a stateful reasoning engine, **LiveKit WebRTC** for ultra-low latency voice interactions, and a **custom Settings Resolver** for near-instant configuration propagation across the stack (**sub‑2s** end-to-end).

---

## Project Overview

The **AI Restaurant Voice & Order Assistant** closes the gap between “digital ordering” and “human-like service” by combining real-time voice infrastructure with a deterministic, state-driven AI layer. Customers interact conversationally (voice or text), while the operator dashboard provides a synchronized, continuously updated view of the active order state and restaurant configuration.

This system is designed with enterprise concerns in mind: **modular architecture**, **runtime configurability**, and **clear separation of concerns** across the frontend, backend, and AI agent runtime.

---

## Key Differentiators

### LangGraph as the Reasoning & Orchestration Layer  
The AI agent is implemented as a **LangGraph-powered state machine**, enabling structured conversation flows, controlled transitions, and predictable handling of multi-step tasks such as order building, item substitution, restaurant status gating, and complaint capture.

### Real-Time Configuration Propagation via Settings Resolver (Sub‑2s)  
A proprietary **Settings Resolver** synchronizes dashboard updates (menu, voice persona, model parameters, restaurant status/profile) with the running AI agent in **under 2 seconds**—eliminating redeploys or restarts and enabling truly “live” operations control.

### Ultra-Low Latency Voice with LiveKit WebRTC  
Voice interactions are delivered over **LiveKit WebRTC**, optimized for responsive turn-taking and natural conversational cadence. This provides the foundation for real-time customer interactions at production quality.

### Full-Stack Architecture: FastAPI (MVC) + React Glassmorphic Dashboard  
- **Backend:** FastAPI organized using an **MVC-style architecture** (clean separation between API layer, business logic, and persistence/data access).  
- **Frontend:** A premium **glassmorphic** React dashboard (React 18 + TypeScript) designed for operator workflows and real-time state visibility.

### Premium AI Integrations  
- **Groq (Llama 3.1):** high-throughput inference for reasoning and intent extraction  
- **Deepgram:** fast, accurate speech-to-text  
- **ElevenLabs:** expressive, high-quality text-to-speech with configurable voice parameters  

---

## Core Capabilities

- **Conversational Ordering & Structured Extraction**  
  Robust natural language understanding for identifying menu items, quantities, and modifiers with **real-time total calculation** and a continuously updated order state.

- **Dynamic Voice Persona Switching (No Restarts)**  
  Instantly switch between premium ElevenLabs personas at runtime. Voice selection and tuning parameters (e.g., stability/similarity) are applied live through the Settings Resolver.

- **Operational Gating (Open/Closed Enforcement)**  
  A single dashboard toggle immediately modifies agent behavior—e.g., refusing orders when the restaurant is closed while still supporting informational queries.

- **Instant Dashboard ↔ Agent Synchronization**  
  Menu updates, stock availability, AI parameters, and brand identity changes propagate end-to-end with **sub‑2s latency**, ensuring the AI always reflects the latest operational truth.

- **Complaint Intake with Structured Persistence**  
  Complaints are captured conversationally and normalized into a structured database format for tracking and follow-up.

---

## Operations Dashboard

A management-grade, glassmorphic dashboard provides complete control over the “AI Brain” without code changes:

1. **Menu Management (CRUD + Availability Controls)**  
   Create/update items, toggle availability, and mark items “Out of Stock.” The AI immediately stops offering unavailable items and can guide users toward alternatives.

2. **Voice Configuration (ElevenLabs)**  
   Select voices and tune voice parameters such as **Stability** and **Similarity Boost** in real time.

3. **AI Runtime Controls (Groq / Llama 3.1)**  
   Switch between Groq-hosted models (e.g., quality vs. speed profiles) and tune parameters like **temperature** to control determinism vs. creativity.

4. **Restaurant Profile Management**  
   Maintain authoritative brand details (name, address, contact info) that the agent uses as ground-truth context.

---

## System Architecture

```mermaid
graph TD
    User((Customer)) -- "Voice/Text" --> WebApp[React Dashboard / Client]
    WebApp -- "WebRTC (Audio/Data)" --> LK[LiveKit Server]
    LK --> Agent[Python AI Agent Runtime]
    
    subgraph AI_Brain [LangGraph Reasoning Layer]
        Agent --> DG[Deepgram STT]
        Agent --> LLM[Llama 3.1 via Groq]
        Agent --> EL[ElevenLabs TTS]
    end
    
    WebApp -- "HTTP + Auth" --> API[FastAPI Backend (MVC)]
    API -- "CRUD + Policies" --> DB[(Supabase Postgres + RLS)]
    LLM -- "Data Ops" --> DB
```

---

## Technology Stack

### AI & Voice Layer
- **LangGraph** — stateful agent orchestration and deterministic conversation flow management  
- **LiveKit (WebRTC)** — ultra-low latency audio transport for natural voice interaction  
- **Groq (Llama 3.1)** — high-performance LLM inference for reasoning and intent parsing  
- **Deepgram** — speech-to-text transcription optimized for real-time workloads  
- **ElevenLabs** — premium-quality text-to-speech and voice persona control  

### Full-Stack Infrastructure
- **Frontend:** React 18 (Vite), TypeScript, Tailwind CSS, Framer Motion (glassmorphic UI)  
- **Backend:** FastAPI (Python 3.11+), organized using an MVC-style structure  
- **Database:** Supabase (PostgreSQL) with Row Level Security (RLS)  
- **DevOps:** Docker + Docker Compose for reproducible local and deployment environments  

---

## Tooling & Platform Services
- **LiveKit Cloud** — managed WebRTC infrastructure for production-grade voice distribution  
- **Supabase Dashboard** — database/auth monitoring and operational visibility  
- **Mermaid.js** — architecture visualization  
- **Postman / Thunder Client** — FastAPI endpoint validation and contract testing  

---

## Local Development

### Option A — Manual Setup (Windows-Friendly)

1. **Start LiveKit server**
   ```powershell
   .\livekit-server.exe --dev
   ```

2. **Start the backend API**
   ```powershell
   cd backend
   pip install -r requirements.txt
   python main.py
   ```

3. **Start the AI voice agent**
   ```powershell
   cd backend
   python livekit_agent.py dev
   ```

4. **Start the frontend**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

### Option B — Docker (One-Command Environment Parity)

- **Windows:** run `run.ps1`  
- **macOS/Linux:**
  ```bash
  chmod +x run.sh && ./run.sh
  ```

---

## Test Phrases

- “Can I see the menu?”  
- “I’d like to order two Zinger Burgers and a Coke.”  
- “What’s the status of the restaurant?”  
- “I want to file a complaint about my late order.”  
- “What is my current total?”  

---

## Resume-Ready Summary (Copy/Paste)

- Built a **voice-first restaurant automation platform** with **LiveKit WebRTC** for ultra-low latency customer interactions and a real-time operator dashboard.  
- Implemented a **LangGraph-based reasoning engine** to orchestrate stateful, multi-step conversations for ordering, availability checks, restaurant status gating, and complaint intake.  
- Designed a custom **Settings Resolver** enabling **sub‑2s synchronization** between dashboard configuration changes (menu, voices, model parameters) and the running AI agent—no restarts required.  
- Delivered a clean **FastAPI backend using an MVC-style architecture**, backed by **Supabase Postgres** with **Row Level Security (RLS)** for secure persistence and operational control.  
- Integrated premium AI services: **Groq (Llama 3.1)** for high-throughput inference, **Deepgram** for STT, and **ElevenLabs** for expressive TTS with runtime voice tuning.
