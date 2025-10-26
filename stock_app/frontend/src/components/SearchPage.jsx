
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SearchPage() {
  const [symbol, setSymbol] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault(); // prevent form reload
    if (symbol.trim() !== '') {
      navigate(`/stock/${symbol.trim().toLowerCase()}`);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4 text-center">Search Stock</h2>
      <form onSubmit={handleSearch} className="flex items-center space-x-2">
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="Enter stock symbol (e.g., AAPL)"
          className="flex-grow p-2 border border-gray-300 rounded"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Search
        </button>
      </form>
    </div>
  );
}

export default SearchPage;



