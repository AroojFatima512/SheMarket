import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Cart from './Cart';
import DynamicProductGrid from '../components/DynamicProductGrid';
import HeroSlider from '../components/HeroSlider';
import FeaturesBanner from '../components/FeaturesBanner';
import SEO from '../components/SEO';


const Home = ({
  addToCart,
  toggleWishlist,
  wishlistItems
}) => <div className="animate-fade-in">
    <SEO title="Home" description="Discover unique artisanal handmade goods crafted by women entrepreneurs." keywords="artisanal, handmade, women entrepreneurs, shemarket" />
    <HeroSlider />
    <FeaturesBanner />
    
    <div style={{
    marginTop: '3rem'
  }}>
      <h2 style={{
      textAlign: 'center',
      marginBottom: '2rem'
    }}>Trending Artisanal Pieces</h2>
      <DynamicProductGrid addToCart={addToCart} limit={4} toggleWishlist={toggleWishlist} wishlistItems={wishlistItems} />
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <Link to="/shop" className="btn btn-secondary">View Full Shop</Link>
      </div>
    </div>
  </div>;

export default Home;
