import React, { useState, useEffect, useRef } from 'react';
import { Activity, TrendingUp, AlertTriangle, DollarSign, Zap, Settings, Play, Pause, CheckCircle, RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const ArbBotPro = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [trades, setTrades] = useState([]);
  const [settings, setSettings] = useState({
    minSpread: 2.5,
    maxPosition: 100,
    maxExposure: 500,
    autoExecute: false,
  });
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef(null);

  // Fetch status from backend
  const fetchStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/api/status`);
      const data = await response.json();
      setStatus(data);
      setIsConnected(true);
      setSettings(data.config);
    } catch (error) {
      console.error('Failed to fetch status:', error);
      setIsConnected(false);
    }
  };

  // Fetch opportunities
  const fetchOpportunities = async () => {
    try {
      const response = await fetch(`${API_URL}/api/opportunities`);
      const data = await response.json();
      setOpportunities(data);
    } catch (error) {
      console.error('Failed to fetch opportunities:', error);
    }
  };

  // Fetch trades
  const fetchTrades = async () => {
    try {
      const response = await fetch(`${API_URL}/api/trades`);
      const data = await response.json();
      setTrades(data);
    } catch (error) {
      console.error('Failed to fetch trades:', error);
    }
  };

  // Execute trade
  const executeTrade = async (marketId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketId }),
      });
      const result = await response.json();
      
      if (result.success) {
        await fetchTrades();
        await fetchStatus();
      } else {
        alert(`Trade failed: ${result.reason}`);
      }
    } catch (error) {
      console.error('Failed to execute trade:', error);
      alert('Failed to execute trade');
    }
    setLoading(false);
  };

  // Update settings
  const updateSettings = async (newSettings) => {
    try {
      await fetch(`${API_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  // Auto-refresh data
  useEffect(() => {
    fetchStatus();
    fetchOpportunities();
    fetchTrades();

    intervalRef.current = setInterval(() => {
      fetchStatus();
      fetchOpportunities();
      fetchTrades();
    }, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const pnl = status ? parseFloat(status.balance) - 10000 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Zap className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Polymarket Arbitrage Bot</h1>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
                <p className="text-slate-400 text-sm">
                  {isConnected ? 'Connected' : 'Disconnected'} • {status?.mode || 'Unknown'} Mode
                </p>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => {
              fetchStatus();
              fetchOpportunities();
              fetchTrades();
            }}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center gap-2 transition-all"
          >
            <RefreshCw className="w-5 h-5" />
            Refresh
          </button>
        </div>

        {/* Warning Banner */}
        {status?.mode === 'LIVE' && (
          <div className="mb-6 bg-red-500/20 border-2 border-red-500 rounded-lg p-4">
            <p className="text-red-400 font-bold text-center text-lg">
              ⚠️ LIVE TRADING MODE ACTIVE - REAL MONEY AT RISK ⚠️
            </p>
          </div>
        )}

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Balance</p>
                <p className="text-2xl font-bold">${status?.balance || '0.00'}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-400" />
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total P&L</p>
                <p className={`text-2xl font-bold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${pnl.toFixed(2)}
                </p>
              </div>
              <TrendingUp className={`w-8 h-8 ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`} />
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Opportunities</p>
                <p className="text-2xl font-bold">{opportunities.length}</p>
              </div>
              <Activity className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Exposure</p>
                <p className="text-2xl font-bold">${status?.exposure || '0'}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-400" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Panel */}
          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-6 border border-slate-700">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-bold">Risk Controls</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Min Spread (%)</label>
                <input
                  type="number"
                  value={settings.minSpread}
                  onChange={(e) => {
                    const newSettings = {...settings, minSpread: parseFloat(e.target.value)};
                    updateSettings(newSettings);
                  }}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                  step="0.1"
                />
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Max Position ($)</label>
                <input
                  type="number"
                  value={settings.maxPosition}
                  onChange={(e) => {
                    const newSettings = {...settings, maxPosition: parseFloat(e.target.value)};
                    updateSettings(newSettings);
                  }}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Max Exposure ($)</label>
                <input
                  type="number"
                  value={settings.maxExposure}
                  onChange={(e) => {
                    const newSettings = {...settings, maxExposure: parseFloat(e.target.value)};
                    updateSettings(newSettings);
                  }}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-700">
                <span className="text-sm text-slate-400">Auto-Execute</span>
                <button
                  onClick={() => {
                    const newSettings = {...settings, autoExecute: !settings.autoExecute};
                    updateSettings(newSettings);
                  }}
                  className={`px-4 py-2 rounded font-semibold ${
                    settings.autoExecute ? 'bg-green-500' : 'bg-slate-700'
                  }`}
                >
                  {settings.autoExecute ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          {/* Opportunities Panel */}
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur rounded-lg p-6 border border-slate-700">
            <h2 className="text-xl font-bold mb-4">Live Opportunities</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {!isConnected ? (
                <p className="text-red-400 text-center py-8">Backend disconnected. Check if server is running.</p>
              ) : opportunities.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No opportunities found. Scanning markets...</p>
              ) : (
                opportunities.map((opp, idx) => (
                  <div key={idx} className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm">{opp.question}</h3>
                        <p className="text-xs text-slate-400 mt-1">
                          {new Date(opp.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        opp.risk === 'LOW' ? 'bg-green-500/20 text-green-400' :
                        opp.risk === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {opp.risk}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mt-3">
                      <div>
                        <p className="text-slate-400">Yes Price</p>
                        <p className="font-semibold">${(opp.yesPrice * 100).toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">No Price</p>
                        <p className="font-semibold">${(opp.noPrice * 100).toFixed(1)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-600">
                      <div>
                        <span className="text-xs text-slate-400">Inefficiency: </span>
                        <span className="text-green-400 font-bold">{opp.inefficiency}%</span>
                      </div>
                      <button
                        onClick={() => executeTrade(opp.marketId)}
                        disabled={loading || !isConnected}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-600 disabled:cursor-not-allowed rounded text-sm font-semibold transition-colors"
                      >
                        {loading ? 'Processing...' : 'Execute'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Trade History */}
        <div className="mt-6 bg-slate-800/50 backdrop-blur rounded-lg p-6 border border-slate-700">
          <h2 className="text-xl font-bold mb-4">Trade History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-2 px-2 text-slate-400">Time</th>
                  <th className="text-left py-2 px-2 text-slate-400">Market</th>
                  <th className="text-left py-2 px-2 text-slate-400">Direction</th>
                  <th className="text-right py-2 px-2 text-slate-400">Size</th>
                  <th className="text-right py-2 px-2 text-slate-400">Profit</th>
                  <th className="text-center py-2 px-2 text-slate-400">Mode</th>
                </tr>
              </thead>
              <tbody>
                {trades.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-slate-400">
                      No trades executed yet
                    </td>
                  </tr>
                ) : (
                  trades.map(trade => (
                    <tr key={trade.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                      <td className="py-2 px-2">
                        {new Date(trade.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-2 px-2 max-w-xs truncate">{trade.question}</td>
                      <td className="py-2 px-2">{trade.direction}</td>
                      <td className="py-2 px-2 text-right">${trade.size}</td>
                      <td className={`py-2 px-2 text-right font-semibold ${
                        parseFloat(trade.estimatedProfit) > 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        ${trade.estimatedProfit}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <span className={`px-2 py-1 rounded text-xs ${
                          trade.mode === 'PAPER TRADE' ? 'bg-blue-500/20 text-blue-400' : 'bg-red-500/20 text-red-400'
                        }`}>
                          {trade.mode}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">
            <strong>Connected to live Polymarket API.</strong> This bot scans real markets every 5 seconds. 
            {status?.mode === 'PAPER' && ' Currently in PAPER TRADING mode - no real money at risk.'}
            {status?.mode === 'LIVE' && ' ⚠️ LIVE TRADING MODE - Real money will be used!'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ArbBotPro;