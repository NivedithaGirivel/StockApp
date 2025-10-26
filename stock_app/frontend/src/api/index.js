const API = "http://localhost:8080/api";

export const fetchStocks = async () => {
  const res = await fetch(`${API}/market/symbols`);
  if (!res.ok) throw new Error("Failed to fetch symbols");
  return await res.json();
};

// Get stock details (company name, symbol ID, etc.)
export const fetchStock = async (symbol) => {
  const detailRes = await fetch(`${API}/market/detail/${symbol}`);
  console.log(typeof symbol);
  if (!detailRes.ok) throw new Error("Failed to fetch details");
  const detail = await detailRes.json();

  const priceRes = await fetch(`${API}/market/history/${symbol}`);
  console.log(priceRes);
  if (!priceRes.ok) throw new Error("Failed to fetch price history");
  const priceHistory = await priceRes.json();
  console.log(priceHistory);

  return { ...detail, history: priceHistory };
};

export const fetchOrders = (userId) =>
  fetch(`${API}/orders/user/${userId}`).then((res) => res.json());

export const fetchPortfolio = (userId) =>
  fetch(`${API}/portfolio/user/${userId}`).then((res) => res.json());

export const placeOrder = (order) =>
  fetch(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  }).then((res) => res.json());

export const fetchHourlyPrices = async (symbol) => {
  const res = await fetch(`${API}/market/hourly-prices/${symbol}/${1}`);
  if (!res.ok) throw new Error("Failed to fetch hourly prices");
  return await res.json();
};

export const fetchDailyPrices = async (symbol) => {
  const res = await fetch(`${API}/market/hourly-prices/${symbol}/${2}`);
  if (!res.ok) throw new Error("Failed to fetch daily prices");
  return await res.json();
};

export const fetchWeeklyPrices = async (symbol) => {
  const res = await fetch(`${API}/market/hourly-prices/${symbol}/${3}`);
  if (!res.ok) throw new Error("Failed to fetch weekly prices");
  return await res.json();
};

// Wishlist API functions
export const getUserWishlist = async (userId) => {
  const res = await fetch(`${API}/wishlist/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch wishlist");
  return await res.json();
};

export const getWishlistWithLiveData = async (userId) => {
  const res = await fetch(`${API}/wishlist/${userId}/live-data`);
  if (!res.ok) throw new Error("Failed to fetch wishlist with live data");
  return await res.json();
};

export const addToWishlist = async (userId, symbol, companyName) => {
  const res = await fetch(`${API}/wishlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, symbol, companyName }),
  });
  if (!res.ok) throw new Error("Failed to add to wishlist");
  return await res.json();
};

export const removeFromWishlist = async (userId, symbol) => {
  const res = await fetch(`${API}/wishlist/${userId}/${symbol}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to remove from wishlist");
  return res.ok;
};

export const checkInWishlist = async (userId, symbol) => {
  const res = await fetch(`${API}/wishlist/${userId}/check/${symbol}`);
  if (!res.ok) throw new Error("Failed to check wishlist status");
  return await res.json();
};

// Wallet API functions
export const getWallet = async (userId) => {
  const res = await fetch(`${API}/wallet/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch wallet");
  return await res.json();
};

export const getWalletBalance = async (userId) => {
  const res = await fetch(`${API}/wallet/${userId}/balance`);
  if (!res.ok) throw new Error("Failed to fetch wallet balance");
  return await res.json();
};

export const addFunds = async (userId, amount, description) => {
  const res = await fetch(`${API}/wallet/deposit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, amount, description }),
  });
  if (!res.ok) throw new Error("Failed to add funds");
  return await res.json();
};

export const purchaseStock = async (userId, symbol, amount, quantity) => {
  const res = await fetch(`${API}/wallet/purchase`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, symbol, amount, quantity }),
  });
  if (!res.ok) throw new Error("Failed to purchase stock");
  return await res.json();
};

export const getTransactionHistory = async (userId) => {
  const res = await fetch(`${API}/wallet/${userId}/transactions`);
  if (!res.ok) throw new Error("Failed to fetch transaction history");
  return await res.json();
};

// Helper function to get stock price
export const getStockPrice = async (symbol) => {
  const res = await fetch(`${API}/market/price/${symbol}`);
  if (!res.ok) throw new Error("Failed to fetch stock price");
  return await res.json();
};

// Portfolio API functions
export const getPortfolioWithLiveData = async (userId) => {
  const res = await fetch(`${API}/portfolio/${userId}/with-live-data`);
  if (!res.ok) throw new Error("Failed to fetch portfolio with live data");
  return await res.json();
};

export const updatePortfolio = async (userId, symbol, quantity, buyPrice) => {
  const res = await fetch(`${API}/portfolio/${userId}/update?symbol=${symbol}&quantity=${quantity}&buyPrice=${buyPrice}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to update portfolio");
  return res.ok;
};

export const sellStock = async (userId, symbol, amount, quantity) => {
  const res = await fetch(`${API}/wallet/sell`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, symbol, amount, quantity }),
  });
  if (!res.ok) throw new Error("Failed to sell stock");
  return await res.json();
};

export const sellFromPortfolio = async (userId, symbol, quantity) => {
  const res = await fetch(`${API}/portfolio/${userId}/sell?symbol=${symbol}&quantity=${quantity}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to sell from portfolio");
  return res.ok;
};

