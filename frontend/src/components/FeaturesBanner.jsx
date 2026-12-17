import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';


const FeaturesBanner = () => {
  const features = [{
    icon: '🚚',
    title: 'Nationwide Delivery',
    desc: 'Fast & trackable shipping'
  }, {
    icon: '🛡️',
    title: 'Secure Checkout',
    desc: '100% protected payments'
  }, {
    icon: '🌟',
    title: 'Authentic Artisans',
    desc: 'Direct from verified creators'
  }];
  return <div className="features-banner">
      {features.map((f, idx) => <div key={idx} className="feature-item">
          <div className="feature-icon">{f.icon}</div>
          <div>
            <h4 style={{
          margin: '0 0 0.2rem 0',
          fontSize: '1.05rem'
        }}>{f.title}</h4>
            <p style={{
          margin: 0,
          fontSize: '0.9rem',
          color: 'var(--color-text-muted)'
        }}>{f.desc}</p>
          </div>
        </div>)}
    </div>;
};

export default FeaturesBanner;
