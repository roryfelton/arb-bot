# ⚡ QUICK SETUP - COPY/PASTE COMMANDS

## FASTEST: Railway + Vercel (15 min)

1. **Upload to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR-USERNAME/arb-bot.git
   git push -u origin main
   ```

2. **Deploy Backend (Railway.app):**
   - Go to https://railway.app
   - "New Project" → "Deploy from GitHub"
   - Select your repo → Choose `arb-bot-backend` folder
   - Add env var: `PAPER_TRADING=true`
   - Copy the public URL (e.g., `https://arb-bot-production.up.railway.app`)

3. **Deploy Frontend (Vercel.com):**
   - Go to https://vercel.com
   - "New Project" → Import your GitHub repo
   - Choose `arb-bot-frontend` folder
   - Add env var: `VITE_API_URL=<your-railway-url>`
   - Deploy

4. **Done!** Open your Vercel URL

---

## LOCAL TESTING (5 min)

### One Command:
```bash
chmod +x start-bot.sh && ./start-bot.sh
```

### Manual:
```bash
# Terminal 1
cd arb-bot-backend
npm install
cp .env.example .env
npm start

# Terminal 2
cd arb-bot-frontend
npm install
echo "VITE_API_URL=http://localhost:3001" > .env.local
npm run dev

# Open: http://localhost:5173
```

---

## GOING LIVE (DANGEROUS - READ README FIRST)

```bash
# Edit arb-bot-backend/.env
PAPER_TRADING=false
POLYMARKET_PRIVATE_KEY=your_key_here
MAX_POSITION=50  # START TINY
MAX_EXPOSURE=200

# Restart
# Railway: git push (auto-deploys)
# Local: Ctrl+C and npm start
```

---

## ENVIRONMENT VARIABLES CHEAT SHEET

### Backend (.env)
```bash
PAPER_TRADING=true              # false = REAL MONEY
STARTING_BALANCE=10000
MIN_SPREAD=2.5                  # Minimum profit %
MAX_POSITION=100                # $ per trade
MAX_EXPOSURE=500                # Total $ at risk
AUTO_EXECUTE=false              # Auto-trade
PORT=3001
```

### Frontend (.env.local)
```bash
VITE_API_URL=http://localhost:3001  # or Railway URL
```

---

## QUICK TESTS

### Test Backend:
```bash
curl http://localhost:3001/api/status
# Should return JSON with balance, mode, etc.
```

### Test Frontend:
- Open http://localhost:5173
- Check "Connected" status (green dot)
- Wait 10 seconds for opportunities
- Click "Execute" on one
- Verify trade appears in history

---

## TROUBLESHOOTING ONE-LINERS

```bash
# Backend won't start
cd arb-bot-backend && npm install && npm start

# Frontend won't start
cd arb-bot-frontend && npm install && npm run dev

# Backend API not connecting
curl http://localhost:3001/api/status

# Check logs
# Railway: Dashboard → Logs
# Local: See terminal output

# Reset everything
rm -rf node_modules package-lock.json && npm install
```

---

## DEPLOYMENT CHECKLIST

- [ ] Code uploaded to GitHub
- [ ] Railway backend deployed
- [ ] Railway env vars set (PAPER_TRADING=true)
- [ ] Vercel frontend deployed
- [ ] Vercel env var set (VITE_API_URL)
- [ ] Opened frontend URL
- [ ] Verified "Connected" status
- [ ] Saw opportunities appear
- [ ] Executed test trade in paper mode
- [ ] Trade appeared in history

---

## STOP COMMANDS

```bash
# Local
Ctrl+C in both terminals

# Railway
Set AUTO_EXECUTE=false in env vars

# Emergency
# Railway: Delete deployment
# Vercel: Delete deployment
```

---

## FILE STRUCTURE

```
arb-bot/
├── arb-bot-backend/       # Node.js server
│   ├── server.js          # Main backend code
│   ├── package.json       # Dependencies
│   └── .env.example       # Config template
├── arb-bot-frontend/      # React app
│   ├── src/
│   │   ├── ArbBotPro.jsx  # Main component
│   │   ├── main.jsx       # Entry point
│   │   └── index.css      # Styles
│   ├── package.json       # Dependencies
│   └── index.html         # HTML entry
├── README.md              # Full documentation
├── DEPLOYMENT.md          # Detailed deploy guide
├── start-bot.sh           # Quick start script
└── .gitignore             # Git ignore rules
```

---

## NEXT STEPS

1. ✅ Test locally first
2. ✅ Run in paper trading for 24 hours
3. ✅ Read the full README.md
4. ✅ Read DEPLOYMENT.md
5. ⚠️ Only then consider live trading (with <$100)

**Remember:** You're competing against professional quant firms.
Most retail arb bots break even at best. Start small!
