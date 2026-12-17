import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Search, Menu } from 'lucide-react';
import UserProfileDropdown from './UserProfileDropdown';

const Navbar = ({ cartCount }) => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchContainerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions when query changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.trim().length > 1) {
        try {
          const res = await fetch(`/api/products/autocomplete?q=${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            const data = await res.json();
            setSuggestions(data);
            setShowSuggestions(true);
          }
        } catch (error) {
          console.error('Error fetching autocomplete suggestions:', error);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 300); // 300ms debounce
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSuggestionClick = (slug) => {
    setShowSuggestions(false);
    setSearchQuery('');
    navigate(`/product/${slug}`);
  };

  const getLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      textDecoration: 'none',
      color: isActive ? 'var(--color-primary)' : 'var(--color-text-dark)',
      fontWeight: isActive ? 'bold' : '500',
      borderBottom: isActive ? '2px solid var(--color-primary)' : 'none',
      paddingBottom: '2px'
    };
  };

  return (
    <nav className="navbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', backgroundColor: 'white', borderBottom: '1px solid #eaeaea', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'var(--color-primary)', fontSize: '1.5rem', fontWeight: 'bold' }}>
          SheMarket
        </Link>
        <div className="nav-links" style={{ display: 'flex', gap: '1.5rem' }}>
          <Link to="/" style={getLinkStyle('/')}>Home</Link>
          <Link to="/shop" style={getLinkStyle('/shop')}>Marketplace</Link>
          <Link to="/sellers" style={getLinkStyle('/sellers')}>Artisans</Link>
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div ref={searchContainerRef} style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
          <input 
            type="text" 
            placeholder="Search handcrafted items..." 
            style={{ padding: '0.5rem 1rem 0.5rem 2.5rem', borderRadius: '20px', border: '1px solid #ddd', outline: 'none', width: '250px' }} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
            onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
          />
          
          {/* Autocomplete Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              width: '100%',
              backgroundColor: 'white',
              border: '1px solid #ddd',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              marginTop: '0.5rem',
              overflow: 'hidden',
              zIndex: 1000
            }}>
              {suggestions.map((item) => (
                <div 
                  key={item._id}
                  onClick={() => handleSuggestionClick(item.slug || item._id)}
                  style={{
                    padding: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    borderBottom: '1px solid #f0f0f0',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9f9f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  <img 
                    src={item.image ? `${item.image}` : '/placeholder.png'} 
                    alt={item.name} 
                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} 
                    onError={(e) => { e.target.src = '/placeholder.png'; }} // safe fallback
                  />
                  <div>
                    <div style={{ fontWeight: '500', fontSize: '0.9rem', color: 'var(--color-text-dark)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>
                      Rs. {item.price}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <Link to="/cart" style={{ textDecoration: 'none', color: 'var(--color-text-dark)', position: 'relative' }}>
          <ShoppingBag size={24} />
          {cartCount > 0 && (
            <span style={{ position: 'absolute', top: '-8px', right: '-8px', backgroundColor: 'var(--color-primary)', color: 'white', fontSize: '0.7rem', padding: '0.2rem 0.4rem', borderRadius: '50%', fontWeight: 'bold' }}>
              {cartCount}
            </span>
          )}
        </Link>
        
        {userInfo ? (
          <UserProfileDropdown user={userInfo} />
        ) : (
          <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1.2rem' }}>Sign In</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
