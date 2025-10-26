import React from "react";
import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const { pathname } = useLocation();

  const navItem = (path, label) => (
    <Link
      to={path}
      className={`ml-4 px-3 py-2 rounded-md text-sm font-medium ${
        pathname === path
          ? "bg-blue-600 text-white"
          : "text-gray-700 hover:bg-blue-200"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="bg-gray-200 shadow-md p-4 flex justify-end rounded-lg">
      {navItem("/", "Home")}
      {navItem("/wishlist", "Wishlist")}
      {navItem("/wallet", "Wallet")}
      {navItem("/orders", "Orders")}
      {navItem("/portfolio", "Portfolio")}
    </nav>
  );
}

export default Navbar;
