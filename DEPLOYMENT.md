# 🚀 1-HOUR DEPLOYMENT GUIDE

## ⚠️ CRITICAL WARNINGS
- **START IN PAPER TRADING MODE** (PAPER_TRADING=true)
- **Test with $10-50 first** if going live
- **You're competing against professional quant firms**
- **Most arb opportunities disappear in seconds**
- **Read Polymarket ToS - some automated trading may be restricted**

---

## OPTION 1: FASTEST DEPLOY (Railway + Vercel) - 15 minutes

### Backend (Railway.app)

1. **Create Railway account**: https://railway.app
2. **Click "New Project" → "Deploy from GitHub"**
3. **Upload the `arb-bot-backend` folder to GitHub**
4. **Select the repo in Railway**
5. **Add environment variables:**
   ```
   PAPER_TRADING=true
   STARTING_BALANCE=10000
   MIN_SPREAD=2.5
   MAX_POSITION=100
   MAX_EXPOSURE=500
   AUTO_EXECUTE=false
   PORT=3001
   ```
6. **Deploy** - Railway will auto-detect Node.js and deploy
7. **Copy the public URL** (e.g., https://your-app.up.railway.app)

### Frontend (Vercel)

1. **Create Vercel account**: https://vercel.com
2. **Upload `arb-bot-frontend` to GitHub**
3. **Click "New Project" → Import your repo**
4. **Add environment variable:**
   ```
   VITE_API_URL=https://your-railway-url.up.railway.app
   ```
5. **Deploy** - Vercel handles the build
6. **Open the live URL** - Your bot is running!

---

## OPTION 2: LOCAL TESTING FIRST - 30 minutes

### Step 1: Backend Setup

```bash
cd arb-bot-backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env - ensure PAPER_TRADING=true
nano .env

# Start server
npm start
```

Server runs at http://localhost:3001

### Step 2: Frontend Setup

```bash
cd arb-bot-frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:3001" > .env.local

# Start dev server
npm run dev
```

Frontend runs at http://localhost:5173

### Step 3: Test It Works

1. Open http://localhost:5173
2. Verify "Connected" status
3. Wait 5-10 seconds for opportunities to appear
4. Click "Execute" on an opportunity
5. Check trade history for "PAPER TRADE" entries

---

## OPTION 3: VPS DEPLOYMENT (DigitalOcean/AWS) - 45 minutes

### Step 1: Create a VPS

**DigitalOcean Droplet:**
- Size: $6/month (1GB RAM)
- OS: Ubuntu 22.04
- Region: Choose closest to US East (Polymarket servers)

### Step 2: SSH and Setup

```bash
ssh root@your-vps-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt-get install -y nodejs

# Install PM2 for process management
npm install -g pm2

# Clone your code
git clone https://github.com/your-username/arb-bot-backend.git
cd arb-bot-backend

# Install dependencies
npm install

# Create .env
nano .env
# Paste your environment variables, save with Ctrl+X

# Start with PM2
pm2 start server.js --name arb-bot
pm2 save
pm2 startup
```

### Step 3: Setup Nginx (optional, for HTTPS)

```bash
apt-get install -y nginx certbot python3-certbot-nginx

# Configure nginx
nano /etc/nginx/sites-available/arb-bot
```

Paste:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
ln -s /etc/nginx/sites-available/arb-bot /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx

# Get SSL certificate
certbot --nginx -d your-domain.com
```

---

## 🎯 GOING LIVE (REAL MONEY)

### ONLY DO THIS AFTER:
- ✅ 24 hours of paper trading
- ✅ Verified P&L calculations are accurate
- ✅ Tested kill switches work
- ✅ Read Polymarket Terms of Service
- ✅ Started with <$100 position sizes

### Step 1: Get Polymarket Setup

1. **Create Polymarket account**
2. **Complete KYC if required**
3. **Fund with USDC on Polygon**
4. **Export your wallet private key** (MetaMask → Account Details → Export)

### Step 2: Update Environment Variables

```bash
PAPER_TRADING=false
POLYMARKET_PRIVATE_KEY=your_private_key_here
MAX_POSITION=50  # START SMALL
MAX_EXPOSURE=200
```

### Step 3: Restart Backend

```bash
# Railway: Push to GitHub, auto-deploys
# VPS: pm2 restart arb-bot
# Local: Ctrl+C and npm start
```

---

## 📊 MONITORING & ALERTS

### Discord Webhook (Quick Alerts)

1. Create Discord server
2. Create webhook in channel settings
3. Add to .env:
   ```
   DISCORD_WEBHOOK=https://discord.com/api/webhooks/your-webhook
   ```

### Add to server.js (after successful trade):

```javascript
async function sendAlert(message) {
  if (process.env.DISCORD_WEBHOOK) {
    await axios.post(process.env.DISCORD_WEBHOOK, {
      content: message
    });
  }
}

// In executeTrade function:
sendAlert(`✅ Trade executed: ${trade.question} - Profit: $${trade.estimatedProfit}`);
```

---

## 🛑 KILL SWITCHES

### Manual Kill Switch
1. Railway/Vercel: Set `AUTO_EXECUTE=false` in dashboard
2. VPS: `pm2 stop arb-bot`
3. Local: Ctrl+C

### Auto Kill Switch (Add to server.js)

```javascript
let consecutiveLosses = 0;
const MAX_CONSECUTIVE_LOSSES = 3;

// In executeTrade:
if (profit < 0) {
  consecutiveLosses++;
  if (consecutiveLosses >= MAX_CONSECUTIVE_LOSSES) {
    CONFIG.AUTO_EXECUTE = false;
    sendAlert('🛑 AUTO-EXECUTE DISABLED - 3 consecutive losses');
  }
} else {
  consecutiveLosses = 0;
}
```

---

## 🔍 TROUBLESHOOTING

### "Backend disconnected"
- Check if backend is running: `curl http://your-backend-url/api/status`
- Verify CORS is enabled
- Check Railway/Vercel logs

### "No opportunities found"
- This is normal - real arb ops are rare
- Lower MIN_SPREAD to see more (but less profitable)
- Polymarket may not have many active markets

### "Failed to execute trade"
- Check you have USDC balance
- Verify private key is correct
- Check Polygon network isn't congested
- Look at backend logs for errors

---

## 📈 REALISTIC EXPECTATIONS

**First Week:**
- Expect to lose $10-50 learning
- Maybe 1-3 real arb opportunities per day
- After fees/slippage: 0.3-0.8% profit per trade

**First Month:**
- If profitable: 3-8% total return
- More likely: Break even while learning
- Bot improvements will be ongoing

**Competition:**
- You're competing against firms with:
  - Co-located servers
  - Advanced ML models
  - Millions in capital
  - Sub-100ms execution

**Your Edge:**
- Smaller size (can enter/exit faster)
- Niche markets (avoid BTC/ETH, focus on politics/sports)
- Manual review of opportunities

---

## 🚨 LEGAL DISCLAIMER

This bot is provided AS-IS for educational purposes. Trading cryptocurrencies and prediction markets involves significant risk. You may lose all your capital. The authors are not responsible for any losses. Check local regulations - prediction markets may be restricted in your jurisdiction. Consult a financial advisor and lawyer before deploying real capital.

---

## ✅ FINAL CHECKLIST

Before going live with real money:

- [ ] Tested 24+ hours in paper trading mode
- [ ] Verified backend connects to Polymarket API
- [ ] Confirmed trades execute correctly
- [ ] Set up monitoring/alerts
- [ ] Tested kill switches
- [ ] Read Polymarket Terms of Service
- [ ] Started with <$100 total capital
- [ ] Have a loss limit (stop if down $50)
- [ ] Understand you're competing against professionals
- [ ] Accepted you'll probably break even at best

---

## 🆘 SUPPORT

**Issues:**
1. Check Railway/Vercel logs
2. Test locally first
3. Verify API endpoints work: `curl http://your-api/api/status`

**Common fixes:**
- Clear browser cache
- Restart backend
- Check environment variables
- Verify CORS settings

Good luck! Start small and learn as you go. 🚀
