import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import HomePage from '../components/HomePage';
import OrdersPage from '../components/OrdersPage';
import PortfolioPage from '../components/PortfolioPage';
import StockDetails from '../components/StockDetails';
import WishlistPage from '../components/WishlistPage';
import WalletPage from '../components/WalletPage';

function AppRoutes() {
  return (
    <>
      {/* <nav>
        <Link to="/">Home</Link> | <Link to="/orders">Orders</Link> | <Link to="/portfolio">Portfolio</Link>
      </nav> */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/stock/:id" element={<StockDetails />} />
      </Routes>
    </>
  );
}
export default AppRoutes;