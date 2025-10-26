import React, { useEffect, useState } from 'react';
import { removeFromWishlist, getWishlistWithLiveData } from '../api';
import { useNavigate } from 'react-router-dom';

function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const userId = "user1"; // For demo purposes

  useEffect(() => {
    loadWishlist();
    const intervalId = setInterval(loadWishlist, 5000); // Update every 5 seconds
    return () => clearInterval(intervalId);
  }, []);

  const loadWishlist = async () => {
    try {
      const wishlistData = await getWishlistWithLiveData(userId);
      setWishlist(wishlistData);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch wishlist:", err);
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (symbol) => {
    try {
      await removeFromWishlist(userId, symbol);
      setWishlist(prev => prev.filter(item => item.symbol !== symbol));
      alert(`${symbol} removed from wishlist`);
    } catch (err) {
      alert("Failed to remove from wishlist");
      console.error("Remove error:", err);
    }
  };

  if (loading) return <div className="p-4">Loading wishlist...</div>;

  if (wishlist.length === 0) {
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">My Wishlist</h2>
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">Your wishlist is empty</p>
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded"
            onClick={() => navigate('/')}
          >
            Browse Stocks
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">My Wishlist ({wishlist.length} items)</h2>
      <div className="flex flex-col gap-4">
        {wishlist.map(item => (
          <div key={item.id} className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-lg font-semibold">{item.symbol.toUpperCase()}</h3>
                <p className="text-gray-600">{item.companyName || 'Company Name'}</p>
                <p className="text-lg font-bold text-green-600">
                  Current Price: ${item.currentPrice || 'Loading...'}
                </p>
                <p className="text-sm text-gray-500">
                  Added: {new Date(item.addedDate).toLocaleDateString()}
                </p>
                {item.priceTime && (
                  <p className="text-xs text-gray-400">
                    Price updated: {new Date(item.priceTime).toLocaleTimeString()}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  className="bg-blue-500 text-white px-3 py-1 rounded"
                  onClick={() => navigate(`/stock/${item.symbol}`)}
                >
                  View Details
                </button>
                <button
                  className="bg-red-500 text-white px-3 py-1 rounded"
                  onClick={() => handleRemoveFromWishlist(item.symbol)}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WishlistPage;

