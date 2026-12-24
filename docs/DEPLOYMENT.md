# NIRNAY Deployment Guide (Backend + Vercel Frontend)

NIRNAY uses a split deployment architecture:

- **Backend (`backend/main.py`)**: FastAPI + LangGraph + WebSockets + local markdown memory (`memory/`). Host on a persistent Python platform (**Render**, **Railway**, or **Fly.io**).
- **Frontend (`src/` → `dist/`)**: Vite + React SPA. Host on **Vercel**.

> Deploy the **backend first** so you have its `https://` URL ready to paste into Vercel's `VITE_API_BASE` environment variable.

---

## Step 1: Deploy the Backend (Render / Railway / Fly.io)

### 1.1 Create a New Web Service
Connect the GitHub repository (`16Rohan/Nirnay`, branch `deploy/vercel-compatible` or `main`) to your backend host.

### 1.2 Build & Install Command
Use `pyproject.toml` / `uv.lock` (not `requirements.txt` alone, which only lists core FastAPI/test packages):

- **Using `uv` (recommended):**
  ```bash
  uv sync --no-dev
  ```
- **Or using `pip`:**
  ```bash
  pip install .
  ```

### 1.3 Start Command
```bash
uvicorn backend.main:app --host 0.0.0.0 --port $PORT
```
*(If using `uv`, run `uv run uvicorn backend.main:app --host 0.0.0.0 --port $PORT`.)*

### 1.4 Backend Environment Variables
Add these in your backend host's **Environment Variables / Secrets** dashboard (see `.env.example`):

| Variable | Example / Notes |
| --- | --- |
| `ORCHESTRATOR_API_KEY` | `nvapi-...` |
| `ENV_ANALYSIS_API_KEY` | `nvapi-...` |
| `RED_TEAM_API_KEY` | `nvapi-...` |
| `BLUE_TEAM_API_KEY` | `nvapi-...` |
| `EVALUATION_API_KEY` | `nvapi-...` |
| `SIMULATOR_API_KEY` | `nvapi-...` |
| `NVIDIA_MODEL_NAME` | `nvidia/nemotron-3-super-120b-a12b` |
| `EVALUATION_MODEL` | `nvidia/nemotron-3-super-120b-a12b` |
| `NUM_RETRIES` | `3` |
| `LLM_TIMEOUT` | `60.0` |
| `ALLOW_FALLBACKS` | `true` |

### 1.5 Persistent `memory/` Storage (Optional)
- `MarkdownStorage` (`backend/memory/storage/markdown.py`) automatically creates `memory/` on startup, so a fresh deploy works with no manual setup.
- If you want simulation records (`memory/decisions/`, `memory/events/`, `memory/scenarios/`) to survive backend restarts/redeploys, attach a **persistent disk/volume** mounted at the project's `memory` directory.

### 1.6 Verify Backend
Once deployed, open your backend URL in a browser:
```text
https://<your-backend-domain>/
```
You should see:
```json
{"status":"ok","system":"NIRNAY"}
```
Copy your `https://<your-backend-domain>` URL (without a trailing slash) for Step 2.

---

## Step 2: Deploy the Frontend on Vercel

### Option A: Vercel Website (First-Time Setup)
1. Go to [vercel.com](https://vercel.com) → **Add New… → Project**.
2. Click **Import** next to `16Rohan/Nirnay`.
3. On **Configure Project**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `./`
   - Expand **Environment Variables** and add:
     - `VITE_API_BASE` = `https://<your-backend-domain>`
     - *(Optional)* `VITE_WS_BASE` = `wss://<your-backend-domain>` *(auto-derived from `VITE_API_BASE` if omitted)*
4. Click **Deploy** (Vercel imports `main` on the initial creation).
5. Switch the project to `deploy/vercel-compatible`:
   - Go to **Settings → Environments → Production → Branch Tracking** (or **Settings → Git → Production Branch**).
   - Set the branch to `deploy/vercel-compatible` and click **Save**.
6. Deploy `deploy/vercel-compatible`:
   - Go to **Deployments** → click **`...`** next to the header → **Create Deployment**.
   - Enter `deploy/vercel-compatible` and click **Create Deployment**.

### Option B: Vercel CLI (Deploys `deploy/vercel-compatible` Directly)
From `d:\Projects\Nirnay` (with `deploy/vercel-compatible` checked out):
```powershell
npx vercel --prod
```
After linking/creating the project, add `VITE_API_BASE` in **Vercel → Settings → Environment Variables** (or via `npx vercel env add VITE_API_BASE production`) and redeploy with `npx vercel --prod`.

---

## Step 3: Post-Deploy Verification
1. Open your Vercel URL and test navigating directly to `/overview`, `/scenarios`, and `/wargaming`, then refresh the page — `vercel.json` rewrites should return `200 OK` (no `404`).
2. Open browser DevTools → **Network**:
   - API calls (`GET /wargame/presets`, etc.) should target `https://<your-backend-domain>`.
   - WebSocket connection on `/wargaming` should connect to `wss://<your-backend-domain>/ws`.
