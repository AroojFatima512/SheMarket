import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer style={{ backgroundColor: '#fff', borderTop: '1px solid #eaeaea', padding: '3rem 2rem 1rem 2rem', marginTop: 'auto' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div>
        <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>SheMarket</h3>
        <p style={{ color: '#666', fontSize: '0.9rem', lineHeight: '1.6' }}>Empowering women entrepreneurs through a digital marketplace for artisanal, handcrafted goods.</p>
      </div>
      <div>
        <h4 style={{ marginBottom: '1rem' }}>Shop</h4>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li><Link to="/shop" style={{ textDecoration: 'none', color: '#666' }}>All Products</Link></li>
          <li><Link to="/sellers" style={{ textDecoration: 'none', color: '#666' }}>Our Artisans</Link></li>
          <li><Link to="/shop?category=Handmade Crafts" style={{ textDecoration: 'none', color: '#666' }}>Handmade Crafts</Link></li>
        </ul>
      </div>
      <div>
        <h4 style={{ marginBottom: '1rem' }}>Support</h4>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li><Link to="/ai-shopper" style={{ textDecoration: 'none', color: '#666' }}>AI Assistant</Link></li>
          <li><a href="#" style={{ textDecoration: 'none', color: '#666' }}>Contact Us</a></li>
          <li><a href="#" style={{ textDecoration: 'none', color: '#666' }}>Return Policy</a></li>
        </ul>
      </div>
      <div>
        <h4 style={{ marginBottom: '1rem' }}>Sell with Us</h4>
        <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem' }}>Join our community of women creators.</p>
        <Link to="/login" className="btn btn-secondary">Become a Seller</Link>
      </div>
    </div>
    <div style={{ textAlign: 'center', marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid #eaeaea', color: '#999', fontSize: '0.85rem' }}>
      &copy; {new Date().getFullYear()} SheMarket. All rights reserved.
    </div>
  </footer>
);

export default Footer;
