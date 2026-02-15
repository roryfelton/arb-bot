# 🤖 Polymarket Arbitrage Bot

Real-time arbitrage detection and execution for Polymarket prediction markets.

## ⚡ FASTEST START (5 Minutes)

### Option 1: Railway + Vercel (Recommended)

**Backend (2 min):**
1. Fork this repo on GitHub
2. Go to [Railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select the `arb-bot-backend` folder
4. Add environment variable: `PAPER_TRADING=true`
5. Deploy → Copy the public URL

**Frontend (2 min):**
1. Go to [Vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo, select `arb-bot-frontend` folder
3. Add environment variable: `VITE_API_URL=<your-railway-url>`
4. Deploy → Open the URL

**Done!** Your bot is live and scanning markets.

---

### Option 2: Local Testing

```bash
# Make script executable
chmod +x start-bot.sh

# Run it
./start-bot.sh

# Open http://localhost:5173
```

Or manually:

```bash
# Terminal 1 - Backend
cd arb-bot-backend
npm install
cp .env.example .env
npm start

# Terminal 2 - Frontend
cd arb-bot-frontend
npm install
echo "VITE_API_URL=http://localhost:3001" > .env.local
npm run dev
```

---

## 📋 What This Bot Does

✅ Scans Polymarket markets every 5 seconds
✅ Detects price inefficiencies (when YES + NO prices ≠ 100%)
✅ Calculates potential arbitrage profits
✅ Risk scoring (LOW/MEDIUM/HIGH)
✅ Auto-execution with configurable limits
✅ Real-time P&L tracking
✅ Paper trading mode (default)

---

## 🎯 Features

### Risk Management
- **Position Limits**: Max size per trade
- **Exposure Caps**: Total open positions limit
- **Minimum Spread**: Filter low-profit opportunities
- **Risk Scoring**: Avoid illiquid or suspicious markets
- **Kill Switch**: Manual or auto-stop on losses

### Real-time Monitoring
- Live opportunity feed
- Trade history with P&L
- Current exposure tracking
- Connection status

### Configuration
- Adjustable risk parameters
- Auto-execute toggle
- Paper trading mode
- Real-time updates without restart

---

## ⚙️ Configuration

### Backend (.env)

```bash
# Trading Mode
PAPER_TRADING=true          # CRITICAL: Set false for real money

# Starting Balance
STARTING_BALANCE=10000

# Risk Parameters
MIN_SPREAD=2.5             # Minimum price inefficiency (%)
MAX_POSITION=100           # Max $ per trade
MAX_EXPOSURE=500           # Max $ total exposure
AUTO_EXECUTE=false         # Auto-trade opportunities

# For Live Trading (DANGEROUS)
# POLYMARKET_PRIVATE_KEY=your_key_here
```

### Frontend (.env.local)

```bash
VITE_API_URL=http://localhost:3001  # Your backend URL
```

---

## 🚨 GOING LIVE (Real Money)

### ⚠️ READ THIS FIRST

**You will probably lose money.** Here's why:
- Opportunities disappear in 1-3 seconds
- Professional quant firms with better tech
- Network latency kills profits
- Gas fees eat small gains
- Slippage on execution
- Market impact on small orderbooks

**If you still want to proceed:**

1. **Test 24+ hours in paper trading**
2. **Start with $50-100 max**
3. **Read Polymarket Terms of Service**
4. **Understand you may lose it all**

### Setup for Live Trading

```bash
# 1. Get Polymarket wallet private key
# In MetaMask: Account Details → Export Private Key

# 2. Fund wallet with USDC on Polygon
# Bridge USDC to Polygon network

# 3. Update backend .env
PAPER_TRADING=false
POLYMARKET_PRIVATE_KEY=your_private_key_here
MAX_POSITION=50           # START SMALL
MAX_EXPOSURE=200

# 4. Restart backend
# Railway: Push to GitHub (auto-deploys)
# Local: Ctrl+C and npm start
```

---

## 📊 Understanding the Strategy

### What is Arbitrage?

In prediction markets, YES and NO prices should sum to ~$1.00 (100% probability).

**Example:**
- YES = $0.60 (60%)
- NO = $0.45 (45%)
- **Total = $1.05 (105%)**

You can buy both sides for $1.05, and when the market resolves, you get $1.00 back.
Wait... you lose $0.05?

**That's the point.** If total < $1.00, you profit. If total > $1.00, it's not an arbitrage.

### Real Arbitrage Example

**Market:** "Will BTC hit $100k by March?"
- Exchange A: YES = $0.55
- Exchange B: NO = $0.40
- **Total = $0.95**

Buy both for $0.95, guaranteed $1.00 payout = **$0.05 profit** (5.3% ROI)

### Why This Bot Works (Sometimes)

1. **Market Inefficiency**: Different exchanges have different liquidity
2. **Slow Arbitrageurs**: Not everyone runs bots
3. **Information Delays**: Prices update at different speeds
4. **Small Markets**: Less competition in niche markets

### Why This Bot Fails (Usually)

1. **Speed**: Professional firms have sub-100ms execution
2. **Capital**: They can move $100k+ per trade
3. **Fees**: Gas + slippage often eat the spread
4. **Rare Opportunities**: Maybe 1-5 per day
5. **Competition**: You're late to the game

---

## 🔍 Monitoring & Alerts

### View Logs

**Railway:**
- Click your deployment → Logs tab
- Real-time streaming

**Local:**
- Terminal shows all activity
- Look for "Found X opportunities"

### Add Discord Alerts

```javascript
// Add to backend server.js
const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK;

async function sendAlert(message) {
  if (DISCORD_WEBHOOK) {
    await axios.post(DISCORD_WEBHOOK, { content: message });
  }
}

// After successful trade:
sendAlert(`✅ Trade: $${trade.estimatedProfit} profit`);
```

---

## 🛑 Kill Switches

### Manual Stop
1. **Railway/Vercel**: Set `AUTO_EXECUTE=false` in env vars
2. **Local**: Ctrl+C in terminal
3. **Frontend**: Toggle Auto-Execute to OFF

### Auto-Stop on Losses

Add to `server.js`:

```javascript
let consecutiveLosses = 0;

// In executeTrade():
if (netProfit < 0) {
  consecutiveLosses++;
  if (consecutiveLosses >= 3) {
    CONFIG.AUTO_EXECUTE = false;
    console.log('🛑 AUTO-STOPPED AFTER 3 LOSSES');
  }
} else {
  consecutiveLosses = 0;
}
```

---

## 📈 Realistic Expectations

### Week 1
- **Goal**: Don't lose money
- **Reality**: -$10 to +$5
- **Opportunities**: 1-3 per day
- **Profit per trade**: $0.50 - $3.00

### Month 1
- **Best case**: +5-8% return
- **Realistic**: Break even
- **Likely**: -2% to +2%

### Long-term
- Market inefficiencies shrink as more bots enter
- You'll need to constantly optimize
- Most retail arb bots fail within 3-6 months

---

## 🐛 Troubleshooting

### "Backend disconnected"
```bash
# Check if backend is running
curl http://localhost:3001/api/status

# Check Railway logs for errors
# Verify CORS is enabled in server.js
```

### "No opportunities found"
This is **normal**. Real arbitrage is rare.
- Lower `MIN_SPREAD` to see more (but less profitable)
- Check Polymarket has active markets
- Wait 5-10 minutes for scan cycles

### "Failed to execute trade"
- Check USDC balance in wallet
- Verify private key is correct
- Check Polygon network status
- Look for gas estimation errors

### "High latency"
- Use VPS near US East Coast (closest to Polymarket)
- Upgrade to faster VPS
- Optimize code (remove console.logs)

---

## 📜 Legal & Risks

### ⚠️ Disclaimers

- **This is not financial advice**
- **You may lose all your money**
- **Prediction markets are legally complex in the US**
- **Polymarket has restricted US access**
- **Automated trading may violate ToS**
- **Each trade may be a taxable event**

### Before Deploying Real Money

1. ✅ Consult a lawyer (seriously)
2. ✅ Consult a tax professional
3. ✅ Read Polymarket Terms of Service
4. ✅ Check your jurisdiction's laws
5. ✅ Accept you'll probably lose money
6. ✅ Only risk what you can afford to lose

---

## 🤝 Contributing

Want to improve the bot?

1. Fork the repo
2. Add your feature
3. Test thoroughly in paper trading
4. Submit a PR

**Useful additions:**
- More exchanges (Kalshi, Manifold)
- Better risk models
- ML-based opportunity detection
- Gas optimization
- Telegram alerts
- Historical backtesting

---

## 📚 Resources

- [Polymarket API Docs](https://docs.polymarket.com/)
- [Kalshi API](https://trading-api.readme.io/reference/getting-started)
- [Prediction Market Arbitrage Guide](https://www.lesswrong.com/posts/example)

---

## 🆘 Support

**Issues:**
1. Check the logs first
2. Test locally before deploying
3. Verify API endpoints work
4. Read the troubleshooting section

**Common Fixes:**
- Clear browser cache
- Restart backend
- Check environment variables
- Verify CORS settings
- Update dependencies

---

## ✅ Final Checklist

Before going live:

- [ ] Tested 24+ hours in paper trading
- [ ] Verified backend connects to Polymarket
- [ ] Confirmed trades execute correctly
- [ ] Set up monitoring/alerts
- [ ] Tested kill switches work
- [ ] Read Polymarket ToS
- [ ] Started with <$100 capital
- [ ] Have a stop-loss ($50 max loss)
- [ ] Understand competition is fierce
- [ ] Accepted likely outcome is breaking even

---

## 📄 License

MIT - Use at your own risk

---

**Remember:** This is a learning project. Professional arbitrage requires:
- Sub-100ms execution
- Co-located servers
- Sophisticated risk models
- Significant capital
- Legal/compliance team

Start small. Learn. Don't expect to get rich. Good luck! 🚀
