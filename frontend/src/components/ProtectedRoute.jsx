import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';


// Protected Route Wrapper
const ProtectedRoute = ({
  children,
  allowedRoles
}) => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  if (!userInfo) {
    return <div style={{
      textAlign: 'center',
      marginTop: '2rem'
    }}>Please <Link to="/login" style={{
        textDecoration: 'underline'
      }}>Log In</Link> to access this page.</div>;
  }
  if (allowedRoles && !allowedRoles.includes(userInfo.role)) {
    return <div style={{
      textAlign: 'center',
      marginTop: '2rem'
    }}>You do not have permission to view this page.</div>;
  }
  return children;
};

// Chatbot Floating Widget
// New Sub-component for Visual Tracking Timeline

export default ProtectedRoute;
