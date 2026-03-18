# Automaton – Workflow Automation Platform

Cloud-native, AI-enhanced workflow automation. This repo runs as a **working prototype** with in-memory storage (no database required).

## Quick start

1. **Install dependencies** (from repo root):
   ```bash
   npm install
   ```

2. **Run backend and frontend**:
   ```bash
   npm run dev
   ```
   - Backend (prototype): http://localhost:8000  
   - Frontend: http://localhost:3000  

3. **Log in**  
   - Email: `demo@example.com`  
   - Password: `password`  

4. **Use the app**  
   - **Workflows**: List, create, edit, and delete workflows.  
   - **Workflow designer**: Open a workflow to add nodes, connect them, and save. Set status to **Active** to allow execution.  
   - **Execute**: From the workflow list or designer, run a workflow (only when status is Active).  
   - **Sentinel (demo)**: Sidebar → **Sentinel** — *Automaton-Sentinel* mission control: live execution trace maps (React Flow), time-travel prompt debugger, active guardrails (Cost Warden, Fact-Checker, PII Masker), self-healing events, and human-in-the-loop (simulate Slack approve). Data is mock/in-memory; restart backend to reset the compliance trace after approving.  

## Project structure

- `packages/backend` – Node/Express API. Prototype runs from `server.js` (in-memory). Full TypeScript app with Postgres/Mongo/Redis lives in `src/` (use `npm run dev:ts` when DBs are configured).  
- `packages/frontend` – React + Vite + React Flow. Proxies `/api` and `/socket.io` to the backend.  

## Optional env

- `packages/backend/.env.example` – Copy to `.env` to set `PORT`, `FRONTEND_URL`, `JWT_SECRET` if needed.

## Troubleshooting

- **Port already in use**: If you see `EADDRINUSE` for port 8000 or 3000, another process is using it. Stop it (e.g. `lsof -i :8000` then `kill <PID>`) or close the other terminal that’s running the app, then run `npm run dev` again.
- **`@tailwindcss/forms` / PostCSS**: The frontend depends on `@tailwindcss/forms` and `@tailwindcss/typography`. Run `npm install` from the repo root so they are installed (workspace hoists them).
