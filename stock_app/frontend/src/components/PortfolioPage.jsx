import React, { useEffect, useState } from 'react';
import { getPortfolioWithLiveData, sellStock, sellFromPortfolio, getWalletBalance } from '../api';

function PortfolioPage() {
  const [portfolioData, setPortfolioData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPortfolio = async () => {
    try {
      setLoading(true);
      const data = await getPortfolioWithLiveData(1);
      setPortfolioData(data);
      setError(null);
    } catch (err) {
      setError('Failed to load portfolio data');
      console.error('Portfolio loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSell = async (symbol, currentPrice, maxQuantity) => {
    const qty = parseInt(prompt(`Enter quantity to sell (max: ${maxQuantity}):`));
    if (qty > 0 && qty <= maxQuantity) {
      try {
        // Use the backend sell functionality which handles both portfolio and wallet updates
        await sellFromPortfolio(1, symbol, qty);
        
        const totalProceeds = currentPrice * qty;
        alert(`Sale successful! Sold ${qty} shares of ${symbol} for $${totalProceeds.toFixed(2)}. Proceeds added to wallet!`);
        
        // Refresh portfolio data
        loadPortfolio();
      } catch (err) {
        alert("Sale failed: " + err.message);
        console.error("Sale error:", err);
      }
    } else if (qty > maxQuantity) {
      alert(`You can only sell up to ${maxQuantity} shares.`);
    }
  };

  useEffect(() => {
    loadPortfolio();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadPortfolio, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6 text-center">Your Portfolio</h2>
        <div className="text-center">Loading portfolio...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6 text-center">Your Portfolio</h2>
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!portfolioData || portfolioData.portfolioItems.length === 0) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6 text-center">Your Portfolio</h2>
        <div className="text-center text-gray-600">
          <p>Your portfolio is empty.</p>
          <p>Start by buying some stocks from the home page!</p>
        </div>
      </div>
    );
  }

  const { portfolioItems, summary } = portfolioData;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6 text-center">Your Portfolio</h2>
      
      {/* Portfolio Summary */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg shadow-lg mb-8">
        <h3 className="text-xl font-semibold mb-4">Portfolio Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-sm opacity-90">Total Investment</p>
            <p className="text-2xl font-bold">${summary.totalInvestment.toFixed(2)}</p>
          </div>
          <div className="text-center">
            <p className="text-sm opacity-90">Current Value</p>
            <p className="text-2xl font-bold">${summary.currentValue.toFixed(2)}</p>
          </div>
          <div className="text-center">
            <p className="text-sm opacity-90">Total P&L</p>
            <p className={`text-2xl font-bold ${summary.isOverallProfit ? 'text-green-300' : 'text-red-300'}`}>
              {summary.isOverallProfit ? '+' : ''}${summary.totalProfitLoss.toFixed(2)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm opacity-90">Total P&L %</p>
            <p className={`text-2xl font-bold ${summary.isOverallProfit ? 'text-green-300' : 'text-red-300'}`}>
              {summary.isOverallProfit ? '+' : ''}{summary.totalProfitLossPercentage.toFixed(2)}%
            </p>
          </div>
        </div>
      </div>

      {/* Portfolio Items */}
      <div className="space-y-4">
        {portfolioItems.map((item, index) => (
          <div key={index} className="bg-white shadow-lg rounded-lg p-6 border-l-4 border-blue-500">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              {/* Stock Info */}
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <h3 className="text-xl font-bold text-gray-800 mr-3">
                    {item.symbol.toUpperCase()}
                  </h3>
                  <span className="text-gray-600">{item.companyName}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Quantity</p>
                    <p className="font-semibold">{item.quantity} shares</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Avg Buy Price</p>
                    <p className="font-semibold">${item.avgBuyPrice.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Current Price</p>
                    <p className="font-semibold">${item.currentPrice.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Total Investment</p>
                    <p className="font-semibold">${item.totalInvestment.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Profit/Loss Info */}
              <div className="mt-4 lg:mt-0 lg:ml-6 text-right">
                <div className="mb-2">
                  <p className="text-sm text-gray-500">Current Value</p>
                  <p className="text-lg font-bold">${item.currentValue.toFixed(2)}</p>
                </div>
                <div className={`p-3 rounded-lg ${item.isProfit ? 'bg-green-100' : 'bg-red-100'}`}>
                  <p className="text-sm text-gray-600">Profit/Loss</p>
                  <p className={`text-xl font-bold ${item.isProfit ? 'text-green-600' : 'text-red-600'}`}>
                    {item.isProfit ? '+' : ''}${item.profitLoss.toFixed(2)}
                  </p>
                  <p className={`text-sm ${item.isProfit ? 'text-green-600' : 'text-red-600'}`}>
                    ({item.isProfit ? '+' : ''}{item.profitLossPercentage.toFixed(2)}%)
                  </p>
                </div>
                
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Refresh Info */}
      <div className="text-center mt-8 text-gray-500 text-sm">
        <p>Portfolio data refreshes automatically every 30 seconds</p>
        <button 
          onClick={loadPortfolio}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Refresh Now
        </button>
      </div>
    </div>
  );
}

export default PortfolioPage;
