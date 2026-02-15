const express = require('express');
const cors = require('cors');
const axios = require('axios');
const WebSocket = require('ws');

const app = express();
app.use(cors());
app.use(express.json());

// Configuration
const CONFIG = {
  POLYMARKET_API: 'https://clob.polymarket.com',
  POLYMARKET_GAMMA_API: 'https://gamma-api.polymarket.com',
  MIN_SPREAD: parseFloat(process.env.MIN_SPREAD || '2.5'),
  MAX_POSITION: parseFloat(process.env.MAX_POSITION || '100'),
  MAX_EXPOSURE: parseFloat(process.env.MAX_EXPOSURE || '500'),
  AUTO_EXECUTE: process.env.AUTO_EXECUTE === 'true',
  PAPER_TRADING: process.env.PAPER_TRADING !== 'false', // Default to paper trading
};

// State
let markets = [];
let opportunities = [];
let trades = [];
let balance = parseFloat(process.env.STARTING_BALANCE || '10000');
let exposure = 0;

// Fetch Polymarket markets
async function fetchPolymarketMarkets() {
  try {
    const response = await axios.get(`${CONFIG.POLYMARKET_GAMMA_API}/markets`, {
      params: {
        closed: false,
        limit: 50,
      }
    });
    
    return response.data.map(market => ({
      id: market.id,
      question: market.question,
      slug: market.slug,
      outcomes: market.outcomes,
      outcomePrices: market.outcomePrices,
      volume: market.volume,
      liquidity: market.liquidity,
      endDate: market.endDate,
    }));
  } catch (error) {
    console.error('Error fetching Polymarket markets:', error.message);
    return [];
  }
}

// Fetch Polymarket orderbook for specific market
async function fetchOrderbook(tokenId) {
  try {
    const response = await axios.get(`${CONFIG.POLYMARKET_API}/book`, {
      params: { token_id: tokenId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching orderbook:', error.message);
    return null;
  }
}

// Calculate arbitrage opportunities
function detectArbitrage(polymarkets) {
  const opps = [];
  
  for (const market of polymarkets) {
    if (!market.outcomePrices || market.outcomePrices.length < 2) continue;
    
    const yesPrice = parseFloat(market.outcomePrices[0]);
    const noPrice = parseFloat(market.outcomePrices[1]);
    
    // Simple arbitrage check: if yes + no prices don't equal ~1.0
    const totalProb = yesPrice + noPrice;
    const inefficiency = Math.abs(1.0 - totalProb) * 100;
    
    if (inefficiency >= CONFIG.MIN_SPREAD) {
      const direction = totalProb < 1.0 ? 'buy_both' : 'sell_both';
      const profit = Math.abs(totalProb - 1.0);
      
      opps.push({
        marketId: market.id,
        question: market.question,
        yesPrice,
        noPrice,
        totalProb,
        inefficiency: inefficiency.toFixed(2),
        direction,
        estimatedProfit: (profit * 100).toFixed(2),
        volume: market.volume,
        liquidity: market.liquidity,
        timestamp: new Date().toISOString(),
        risk: calculateRisk(market, inefficiency),
      });
    }
  }
  
  return opps.sort((a, b) => b.inefficiency - a.inefficiency);
}

function calculateRisk(market, spread) {
  let riskScore = 0;
  
  if (spread > 10) riskScore += 2; // Too good to be true?
  if (market.liquidity < 1000) riskScore += 2;
  if (market.volume < 5000) riskScore += 1;
  
  if (riskScore >= 3) return 'HIGH';
  if (riskScore >= 1) return 'MEDIUM';
  return 'LOW';
}

// Execute trade (paper or real)
async function executeTrade(opportunity) {
  if (exposure + CONFIG.MAX_POSITION > CONFIG.MAX_EXPOSURE) {
    console.log('Max exposure reached');
    return { success: false, reason: 'Max exposure reached' };
  }
  
  const size = Math.min(CONFIG.MAX_POSITION, balance / 2);
  const estimatedProfit = parseFloat(opportunity.estimatedProfit);
  
  const trade = {
    id: Date.now(),
    marketId: opportunity.marketId,
    question: opportunity.question,
    direction: opportunity.direction,
    size: size.toFixed(2),
    yesPrice: opportunity.yesPrice.toFixed(3),
    noPrice: opportunity.noPrice.toFixed(3),
    estimatedProfit: estimatedProfit.toFixed(2),
    timestamp: new Date().toISOString(),
    status: CONFIG.PAPER_TRADING ? 'paper' : 'pending',
    mode: CONFIG.PAPER_TRADING ? 'PAPER TRADE' : 'LIVE',
  };
  
  if (CONFIG.PAPER_TRADING) {
    // Paper trading - just log it
    console.log('PAPER TRADE:', trade);
    trade.status = 'completed';
    balance += estimatedProfit;
    exposure += size;
    
    // Simulate position close
    setTimeout(() => {
      exposure = Math.max(0, exposure - size);
    }, 30000);
  } else {
    // REAL TRADING - You need to implement actual order execution
    // This requires:
    // 1. Wallet private key
    // 2. USDC approval
    // 3. Order signing
    // 4. Transaction submission
    console.log('LIVE TRADE - NOT IMPLEMENTED YET');
    console.log('Add real execution logic here');
    return { success: false, reason: 'Live trading not implemented' };
  }
  
  trades.unshift(trade);
  if (trades.length > 100) trades = trades.slice(0, 100);
  
  return { success: true, trade };
}

// API Endpoints
app.get('/api/status', (req, res) => {
  res.json({
    running: true,
    mode: CONFIG.PAPER_TRADING ? 'PAPER' : 'LIVE',
    balance: balance.toFixed(2),
    exposure: exposure.toFixed(2),
    opportunitiesCount: opportunities.length,
    tradesCount: trades.length,
    config: {
      minSpread: CONFIG.MIN_SPREAD,
      maxPosition: CONFIG.MAX_POSITION,
      maxExposure: CONFIG.MAX_EXPOSURE,
      autoExecute: CONFIG.AUTO_EXECUTE,
    }
  });
});

app.get('/api/opportunities', (req, res) => {
  res.json(opportunities);
});

app.get('/api/trades', (req, res) => {
  res.json(trades);
});

app.post('/api/execute', async (req, res) => {
  const { marketId } = req.body;
  const opp = opportunities.find(o => o.marketId === marketId);
  
  if (!opp) {
    return res.status(404).json({ error: 'Opportunity not found' });
  }
  
  const result = await executeTrade(opp);
  res.json(result);
});

app.post('/api/config', (req, res) => {
  const { minSpread, maxPosition, maxExposure, autoExecute } = req.body;
  
  if (minSpread !== undefined) CONFIG.MIN_SPREAD = parseFloat(minSpread);
  if (maxPosition !== undefined) CONFIG.MAX_POSITION = parseFloat(maxPosition);
  if (maxExposure !== undefined) CONFIG.MAX_EXPOSURE = parseFloat(maxExposure);
  if (autoExecute !== undefined) CONFIG.AUTO_EXECUTE = autoExecute;
  
  res.json({ success: true, config: CONFIG });
});

// Main scan loop
async function scanMarkets() {
  try {
    console.log('Scanning Polymarket...');
    const polymarkets = await fetchPolymarketMarkets();
    markets = polymarkets;
    
    const opps = detectArbitrage(polymarkets);
    opportunities = opps;
    
    console.log(`Found ${opps.length} opportunities`);
    
    // Auto-execute if enabled
    if (CONFIG.AUTO_EXECUTE && opps.length > 0) {
      const bestOpp = opps[0];
      if (bestOpp.risk !== 'HIGH') {
        console.log('Auto-executing best opportunity...');
        await executeTrade(bestOpp);
      }
    }
  } catch (error) {
    console.error('Scan error:', error.message);
  }
}

// Start scanning
setInterval(scanMarkets, 5000); // Scan every 5 seconds
scanMarkets(); // Initial scan

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🤖 Arb bot backend running on port ${PORT}`);
  console.log(`📊 Mode: ${CONFIG.PAPER_TRADING ? 'PAPER TRADING' : '⚠️  LIVE TRADING ⚠️'}`);
  console.log(`💰 Starting balance: $${balance}`);
});
