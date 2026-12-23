import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DemoSimulatorBar from './components/DemoSimulatorBar';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Auth from './pages/Auth';
import OrderDetail from './pages/OrderDetail';
import WalletProfile from './pages/WalletProfile';
import Disputes from './pages/Disputes';
import EscrowGuide from './pages/EscrowGuide';
import SellerDashboard from './pages/SellerDashboard';
import AdminVerifierDashboard from './pages/AdminVerifierDashboard';

const App = () => {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-charcoal">
      <Header />
      <Navbar />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/wallet" element={<WalletProfile />} />
          <Route path="/profile" element={<Navigate to="/wallet" replace />} />
          <Route path="/disputes" element={<Disputes />} />
          <Route path="/escrow-guide" element={<EscrowGuide />} />
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="/admin" element={<AdminVerifierDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <Footer />
      <DemoSimulatorBar />
    </div>
  );
};

export default App;
