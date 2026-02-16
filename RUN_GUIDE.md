# AI Project Finder - How to Run

Follow these steps to get both the backend and frontend up and running.

## 1. Prerequisites
- **Python 3.8+** installed.
- **Node.js 18+** and **npm** installed.

---

## 2. Backend Setup (FastAPI)

> [!IMPORTANT]
> Make sure you are in the **backend** folder! Check your terminal prompt: it should end in `...\AI-Project-Finder\backend`.

1. **Navigate to backend**: `cd backend`
2. **Install**: `pip install -r requirements.txt`
3. **Run**: `python main.py`
4. **Verify**: Open [http://localhost:8000/health](http://localhost:8000/health) in your browser.
   - **Correct Result**: You see `{"status":"ok"}`.
   - **Don't panic**: If you go to just `localhost:8000`, you will see `{"detail":"Not Found"}`. This is **normal** because the backend doesn't have a homepage!

---

## 3. Frontend Setup (Next.js)

> [!IMPORTANT]
> Make sure you are in the **frontend** folder! Check your terminal prompt: it should end in `...\AI-Project-Finder\frontend`.

1. **Open a NEW terminal window**.
2. **Navigate to frontend**: `cd frontend`
3. **Install**: `npm install`
4. **Run**: `npm run dev`
5. **Verify**: Open [http://localhost:3000](http://localhost:3000). You should see the UI.

---

## 4. Verification
- **Backend**: Visit [http://localhost:8000/health](http://localhost:8000/health). You should see `{"status": "ok"}`.
---

## 5. Troubleshooting

### Port Already in Use (Errno 10048)
If you see an error like `[winerror 10048] only one usage of each socket address...`, it means port 8000 is already occupied.
- **Solution**: Find the terminal window where the backend is already running and stop it (Ctrl+C), or close it. If you can't find it, you can kill the process using:
  ```powershell
  Stop-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess -Force
  ```

### UnicodeDecodeError in .env
If the backend fails to start with a decoding error, ensure your `.env` file is saved with **UTF-8** encoding (not UTF-16 or with BOM). I have already fixed this in the current setup.
