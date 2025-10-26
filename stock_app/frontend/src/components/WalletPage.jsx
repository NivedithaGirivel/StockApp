import React, { useEffect, useState } from 'react';
import { getWallet, addFunds, getTransactionHistory } from '../api';

function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingFunds, setAddingFunds] = useState(false);
  const [amount, setAmount] = useState('');
  const userId = "user1"; // For demo purposes

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      const [walletData, transactionData] = await Promise.all([
        getWallet(userId),
        getTransactionHistory(userId)
      ]);
      setWallet(walletData);
      setTransactions(transactionData);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch wallet data:", err);
      setLoading(false);
    }
  };

  const handleAddFunds = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    setAddingFunds(true);
    try {
      await addFunds(userId, parseFloat(amount), "Manual deposit");
      setAmount('');
      await loadWalletData(); // Refresh data
      alert(`$${amount} added to wallet successfully`);
    } catch (err) {
      alert("Failed to add funds");
      console.error("Add funds error:", err);
    } finally {
      setAddingFunds(false);
    }
  };

  const formatTransactionType = (type) => {
    switch (type) {
      case 'DEPOSIT': return 'Deposit';
      case 'WITHDRAWAL': return 'Withdrawal';
      case 'STOCK_PURCHASE': return 'Stock Purchase';
      case 'STOCK_SALE': return 'Stock Sale';
      default: return type;
    }
  };

  const getTransactionColor = (type) => {
    switch (type) {
      case 'DEPOSIT': 
      case 'STOCK_SALE': 
        return 'text-green-600';
      case 'WITHDRAWAL': 
      case 'STOCK_PURCHASE': 
        return 'text-red-600';
      default: 
        return 'text-gray-600';
    }
  };

  if (loading) return <div className="p-4">Loading wallet...</div>;

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">My Wallet</h2>
      
      {/* Wallet Balance Card */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-2">Current Balance</h3>
        <p className="text-3xl font-bold">${wallet?.balance?.toFixed(2) || '0.00'}</p>
        <p className="text-sm opacity-80">
          Last updated: {wallet?.updatedDate ? new Date(wallet.updatedDate).toLocaleString() : 'N/A'}
        </p>
      </div>

      {/* Add Funds Form */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Add Funds</h3>
        <form onSubmit={handleAddFunds} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter amount"
              required
            />
          </div>
          <button
            type="submit"
            disabled={addingFunds}
            className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            {addingFunds ? 'Adding...' : 'Add Funds'}
          </button>
        </form>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
        {transactions.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No transactions yet</p>
        ) : (
          <div className="space-y-3">
            {transactions.map(transaction => (
              <div key={transaction.id} className="border-b border-gray-200 pb-3 last:border-b-0">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{formatTransactionType(transaction.transactionType)}</p>
                    <p className="text-sm text-gray-600">{transaction.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(transaction.transactionDate).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${getTransactionColor(transaction.transactionType)}`}>
                      {transaction.transactionType === 'DEPOSIT' || transaction.transactionType === 'STOCK_SALE' ? '+' : '-'}
                      ${transaction.amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default WalletPage;

