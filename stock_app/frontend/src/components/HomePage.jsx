import React, { useEffect, useState } from 'react';
import { fetchStocks, placeOrder, addToWishlist, removeFromWishlist, checkInWishlist, purchaseStock, getWalletBalance, updatePortfolio, sellStock, sellFromPortfolio } from '../api';
import { useNavigate } from 'react-router-dom';

function HomePage() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(""); 
  const [wishlistItems, setWishlistItems] = useState(new Set());
  const [walletBalance, setWalletBalance] = useState(0);
  const navigate = useNavigate();
  const userId = "user1"; // For demo purposes

  useEffect(() => {
    const loadStocks = async () => {
      try {
        const stockData = await fetchStocks();
        setStocks(stockData);
        
        // Check wishlist status for each stock
        const wishlistStatus = new Set();
        for (const stock of stockData) {
          try {
            const response = await checkInWishlist(userId, stock.symbol);
            if (response.inWishlist) {
              wishlistStatus.add(stock.symbol);
            }
          } catch (err) {
            console.error(`Failed to check wishlist for ${stock.symbol}:`, err);
          }
        }
        setWishlistItems(wishlistStatus);
        
        // Load wallet balance
        try {
          const balanceResponse = await getWalletBalance(userId);
          setWalletBalance(balanceResponse.balance);
        } catch (err) {
          console.error("Failed to fetch wallet balance:", err);
        }
        
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch stocks:", err);
      }
    };

    loadStocks(); // fetch

    const intervalId = setInterval(loadStocks, 5000); // fetch every 5 seconds

    return () => clearInterval(intervalId); 
  }, [userId]);

  const handleTrade = async (symbol, price, orderType) => {
    const qty = parseInt(prompt("Enter quantity:"));
    if (qty > 0) {
      try {
        if (orderType === "BUY") {
          const totalCost = price * qty;
          
          // Check if user has sufficient funds
          if (walletBalance < totalCost) {
            alert(`Insufficient funds! You need $${totalCost.toFixed(2)} but only have $${walletBalance.toFixed(2)}. Please add funds to your wallet.`);
            navigate('/wallet');
            return;
          }
          
          // Use wallet to purchase
          await purchaseStock(userId, symbol, totalCost, qty);
          
          // Update portfolio with the purchase
          await updatePortfolio(1, symbol, qty, price);
          
          // Also place the order in the traditional system
          await placeOrder({ symbol, quantity: qty, buy_price: price, orderType, userId: 1 });
          
          alert(`Purchase successful! Bought ${qty} shares of ${symbol} for $${totalCost.toFixed(2)}. Portfolio updated!`);
          
          // Refresh wallet balance
          const balanceResponse = await getWalletBalance(userId);
          setWalletBalance(balanceResponse.balance);
        } else if (orderType === "SELL") {
          const totalProceeds = price * qty;
          
          try {
            // First, try to sell from portfolio (this will check if user has enough shares)
            await sellFromPortfolio(1, symbol, qty);
            
            // If successful, add proceeds to wallet
            await sellStock(userId, symbol, totalProceeds, qty);
            
            // Also place the order in the traditional system
            await placeOrder({ symbol, quantity: qty, buy_price: price, orderType, userId: 1 });
            
            alert(`Sale successful! Sold ${qty} shares of ${symbol} for $${totalProceeds.toFixed(2)}. Proceeds added to wallet!`);
            
            // Refresh wallet balance
            const balanceResponse = await getWalletBalance(userId);
            setWalletBalance(balanceResponse.balance);
          } catch (portfolioError) {
            // If portfolio sale fails, it means user doesn't have enough shares
            alert(`Cannot sell: ${portfolioError.message}`);
            return;
          }
        }
      } catch (err) {
        alert("Transaction failed: " + err.message);
        console.error("Trade error:", err);
      }
    }
  };

  const handleWishlistToggle = async (symbol, companyName) => {
    try {
      if (wishlistItems.has(symbol)) {
        await removeFromWishlist(userId, symbol);
        setWishlistItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(symbol);
          return newSet;
        });
        alert(`${symbol} removed from wishlist`);
      } else {
        await addToWishlist(userId, symbol, companyName);
        setWishlistItems(prev => new Set(prev).add(symbol));
        alert(`${symbol} added to wishlist`);
      }
    } catch (err) {
      alert("Wishlist operation failed");
      console.error("Wishlist error:", err);
    }
  };

  if (loading) return <div>Loading stocks...</div>;

  const filteredStocks = stocks.filter(stock =>
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.companyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="">
      {/* Wallet Balance Display */}
      <div className="bg-blue-100 rounded-lg p-4 mb-4 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Wallet Balance</h3>
          <p className="text-2xl font-bold text-green-600">${walletBalance.toFixed(2)}</p>
        </div>
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={() => navigate('/wallet')}
        >
          Manage Wallet
        </button>
      </div>

      <input
        type="text"
        placeholder="Search stocks..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="border p-2 mb-4 w-full rounded-lg "
      />

      <h2 className="text-2xl font-bold mb-4">All Stocks</h2>
      <div className="flex flex-col gap-4">
        {filteredStocks.map(stock => (
          <div key={stock.symbol} className="bg-white rounded-lg shadow-lg p-4">
            <h3 className="text-lg font-semibold">{stock.symbol.toUpperCase()} - {stock.companyName}</h3>
            <p className="text-gray-700">Price: ${stock.currentPrice ?? 'Loading...'}</p>
            <div className="mt-2 flex gap-3">
              <button
                className="bg-[#85a7ec] text-white px-3 py-1 rounded"
                onClick={() => navigate(`/stock/${stock.symbol}`)}
              >
                View
              </button>
              <button
                className="bg-[#3b4f64] text-white px-3 py-1 rounded"
                onClick={() => handleTrade(stock.symbol, stock.currentPrice,"BUY")}
              >
                Buy
              </button>
              <button
                className="bg-[#76cfe3] text-white px-3 py-1 rounded"
                onClick={() => handleTrade(stock.symbol,stock.currentPrice, "SELL")}
              >
                Sell
              </button>
              <button
                className={`px-3 py-1 rounded ${
                  wishlistItems.has(stock.symbol) 
                    ? 'bg-red-500 text-white' 
                    : 'bg-yellow-500 text-white'
                }`}
                onClick={() => handleWishlistToggle(stock.symbol, stock.companyName)}
              >
                {wishlistItems.has(stock.symbol) ? '❤️ Remove' : '🤍 Add to Wishlist'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HomePage;   