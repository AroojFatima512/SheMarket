import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import SellersPage from './pages/SellersPage';
import AuthPage from './pages/AuthPage';
import Cart from './pages/Cart';
import AdminDashboard from './pages/AdminDashboard';
import SellerDashboard from './pages/SellerDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import ProductDetail from './pages/ProductDetail';
import VirtualShopperPage from './pages/VirtualShopperPage';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';
import './index.css';

const AppContent = ({ cartItems, addToCart, removeFromCart, removeFromCartByName, updateCartQty, clearCart, toggleWishlist, wishlistItems }) => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/dashboard/admin');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar cartCount={cartItems.reduce((acc, item) => acc + (item.qty || 1), 0)} />
      
      <main style={{ flex: 1, padding: isAdminRoute ? '0' : '2rem', maxWidth: isAdminRoute ? '100%' : '1200px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <Routes>
          <Route path="/" element={<Home addToCart={addToCart} toggleWishlist={toggleWishlist} wishlistItems={wishlistItems} />} />
          <Route path="/shop" element={<Shop addToCart={addToCart} toggleWishlist={toggleWishlist} wishlistItems={wishlistItems} />} />
          <Route path="/sellers" element={<SellersPage addToCart={addToCart} />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/cart" element={<Cart cartItems={cartItems} removeFromCart={removeFromCart} clearCart={clearCart} updateCartQty={updateCartQty} />} />
          <Route path="/product/:slug" element={<ProductDetail addToCart={addToCart} toggleWishlist={toggleWishlist} wishlistItems={wishlistItems} />} />
          
          {/* AI Assistant */}
          <Route path="/ai-shopper" element={<VirtualShopperPage addToCart={addToCart} removeFromCartByName={removeFromCartByName} />} />
          
          {/* Dashboards */}
          <Route path="/dashboard/customer" element={
            <ProtectedRoute allowedRoles={['customer', 'admin', 'seller']}>
              <CustomerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/seller" element={
            <ProtectedRoute allowedRoles={['seller', 'admin']}>
              <SellerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
      
      {!isAdminRoute && <Footer />}
      
      {/* Floating Chatbot Widget Button */}
      <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000 }}>
        <a href="/ai-shopper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: '50%', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textDecoration: 'none' }}>
          <span style={{ fontSize: '1.5rem' }}>💬</span>
        </a>
      </div>
    </div>
  );
};

const App = () => {
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const toggleWishlist = (product) => {
    setWishlistItems(prev => {
      const exists = prev.find(item => item._id === product._id);
      let newWishlist;
      if (exists) {
        newWishlist = prev.filter(item => item._id !== product._id);
      } else {
        newWishlist = [...prev, product];
      }
      localStorage.setItem('wishlist', JSON.stringify(newWishlist));
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        fetch('/api/users/profile/sync', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
          },
          body: JSON.stringify({ wishlistItems: newWishlist })
        }).catch(err => console.error('Wishlist sync error:', err));
      }
      
      return newWishlist;
    });
  };

  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) {
        return prev.map(item => item._id === product._id ? { ...item, qty: (item.qty || 1) + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    alert(`${product.name} added to cart!`);
  };

  const removeFromCart = (indexToRemove) => {
    setCartItems(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const removeFromCartByName = (productName) => {
    setCartItems(prev => {
       if (!productName) return prev;
       const lowerName = productName.toLowerCase();
       const index = prev.findIndex(item => item.name.toLowerCase().includes(lowerName));
       if (index !== -1) {
          alert(`${prev[index].name} removed from cart!`);
          return prev.filter((_, i) => i !== index);
       }
       alert(`Could not find ${productName} in your cart.`);
       return prev;
    });
  };

  const updateCartQty = (id, change) => {
    setCartItems(prev => prev.map(item => {
      if (item._id === id) {
        const newQty = (item.qty || 1) + change;
        return { ...item, qty: newQty > 0 ? newQty : 1 };
      }
      return item;
    }));
  };

  const clearCart = () => setCartItems([]);

  return (
    <Router>
      <AppContent 
        cartItems={cartItems}
        addToCart={addToCart}
        removeFromCart={removeFromCart}
        removeFromCartByName={removeFromCartByName}
        updateCartQty={updateCartQty}
        clearCart={clearCart}
        toggleWishlist={toggleWishlist}
        wishlistItems={wishlistItems}
      />
    </Router>
  );
};

export default App;
