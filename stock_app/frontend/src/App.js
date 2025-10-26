import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import Navbar from "./components/Navbar";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="bg-gray-100 min-h-screen p-4">
        <div className="bg-white w-4/5 mx-auto mt-4 rounded-lg shadow-lg p-6">
          <Navbar />
          <div className="mt-4 ">
            <AppRoutes />
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
