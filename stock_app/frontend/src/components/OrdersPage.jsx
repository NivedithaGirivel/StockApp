import React, { useEffect, useState } from 'react';
import { fetchOrders ,fetchStocks } from '../api';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
   const [stockPrices, setStockPrices] = useState({});



  useEffect(() => {
    // Fetch both orders and stocks
    const loadData = async () => {
      const [orderData, stockData] = await Promise.all([
        fetchOrders(1),
       fetchStocks()
      ]);

      setOrders(orderData);

      // Convert array to { symbol: price }
      const prices = {};
      stockData.forEach(stock => {
        prices[stock.symbol.toLowerCase()] = stock.currentPrice;
      });

      setStockPrices(prices);
    };

    loadData();
  }, []);

  const getStatusText = (code) => {
    switch (code) {
      case 0: return 'Placed';
      case 1: return 'Pending';
      case 2: return 'Success';
      case 3: return 'Failed';
      default: return 'Unknown';
    }
  };

  const getStatusStyle = (code) => {
    switch (code) {
      case 0: return 'text-blue-600 bg-blue-100';
      case 1: return 'text-yellow-700 bg-yellow-100';
      case 2: return 'text-green-700 bg-green-100';
      case 3: return 'text-red-700 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6 text-center">Your Orders</h2>
      <div className="space-y-4">
       
        {orders.map((order) => {
          const symbol = order.symbol?.toLowerCase();
         const currentPrice = stockPrices[symbol] ?? 'Loading...';

          return (
            <div key={order.id} className="bg-white shadow rounded p-5 border border-gray-200">
              <div className="text-gray-800">
                <div className="mb-2 font-medium text-lg">{order.order_type}</div>
                <div className="text-sm">
                  Symbol: <span className="font-medium">{order.symbol?.toUpperCase()}</span> | 
                  Qty: <span className="font-medium">{order.quantity}</span> |
                  Buy Price: <span className="font-medium">{order.buy_price}</span> 
                  Current Price: <span className="font-medium">{currentPrice}</span> 
                </div>
                <div className="mt-2">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusStyle(order.status_code)}`}>
                    {getStatusText(order.status_code)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OrdersPage;
