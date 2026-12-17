import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';


const UserProfileDropdown = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const navigate = useNavigate();
  const location = useLocation();

  if (!userInfo) {
    return <Link to="/login" className="icon-button"><User size={22} /></Link>;
  }

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    window.location.href = '/login';
  };

  return (
    <div style={{ position: 'relative' }} onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
      <div className="icon-button" style={{ color: 'var(--color-primary)', cursor: 'pointer', padding: '0.5rem' }}>
        <User size={22} />
      </div>
      
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          backgroundColor: 'white',
          border: '1px solid #eee',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          minWidth: '200px',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          padding: '0.5rem 0'
        }}>
          <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid #eee', marginBottom: '0.5rem' }}>
            <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{userInfo.name}</div>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>{userInfo.email}</div>
          </div>
          
          <Link 
            to="/dashboard/customer" 
            style={{ 
              padding: '0.5rem 1rem', 
              textDecoration: 'none', 
              color: location.pathname === '/dashboard/customer' ? 'var(--color-primary)' : '#333', 
              fontWeight: location.pathname === '/dashboard/customer' ? 'bold' : 'normal',
              fontSize: '0.9rem', 
              display: 'block',
              backgroundColor: location.pathname === '/dashboard/customer' ? '#FFF5F5' : 'transparent'
            }} 
            onClick={() => setIsOpen(false)}
          >
            My Profile & Orders
          </Link>
          
          {userInfo.role === 'admin' && (
            <Link 
              to="/dashboard/admin" 
              style={{ 
                padding: '0.5rem 1rem', 
                textDecoration: 'none', 
                color: location.pathname === '/dashboard/admin' ? 'var(--color-primary)' : '#333', 
                fontWeight: location.pathname === '/dashboard/admin' ? 'bold' : 'normal', 
                fontSize: '0.9rem', 
                display: 'block',
                backgroundColor: location.pathname === '/dashboard/admin' ? '#FFF5F5' : 'transparent'
              }} 
              onClick={() => setIsOpen(false)}
            >
              Admin Control Panel
            </Link>
          )}
          
          {userInfo.role === 'seller' && (
            <Link 
              to="/dashboard/seller" 
              style={{ 
                padding: '0.5rem 1rem', 
                textDecoration: 'none', 
                color: location.pathname === '/dashboard/seller' ? 'var(--color-primary)' : '#333', 
                fontWeight: location.pathname === '/dashboard/seller' ? 'bold' : 'normal', 
                fontSize: '0.9rem', 
                display: 'block',
                backgroundColor: location.pathname === '/dashboard/seller' ? '#FFF5F5' : 'transparent'
              }} 
              onClick={() => setIsOpen(false)}
            >
              Seller Dashboard
            </Link>
          )}

          <div style={{ borderTop: '1px solid #eee', marginTop: '0.5rem', paddingTop: '0.5rem' }}>
            <button onClick={handleLogout} style={{ width: '100%', textAlign: 'left', padding: '0.5rem 1rem', background: 'none', border: 'none', color: '#D32F2F', cursor: 'pointer', fontSize: '0.9rem' }}>
              Log Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfileDropdown;
