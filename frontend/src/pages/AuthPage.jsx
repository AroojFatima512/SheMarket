import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import Shop from './Shop';

const AuthPage = () => {
  const [isLogin, setIsLogin] = React.useState(true);
  const [isForgotPassword, setIsForgotPassword] = React.useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = React.useState(1);
  const [resetData, setResetData] = React.useState({ email: '', otp: '', newPassword: '' });
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    phone: '',
    gender: '',
    language: 'English',
    birthday: ''
  });
  const [message, setMessage] = React.useState('');
  const handleChange = e => setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch('/api/users/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credentialResponse.credential })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Success! Welcome ${data.name}`);
        localStorage.setItem('userInfo', JSON.stringify(data));
        window.location.href = data.role === 'customer' ? '/' : `/dashboard/${data.role}`;
      } else {
        setMessage(`Google Auth Error: ${data.message}`);
      }
    } catch (err) {
      setMessage('Network error during Google sign-in.');
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (forgotPasswordStep === 1) {
      const res = await fetch('/api/users/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetData.email })
      });
      if (res.ok) {
        setMessage('OTP sent to your email!');
        setForgotPasswordStep(2);
      } else {
        setMessage('Error sending OTP. Please check your email.');
      }
    } else {
      const res = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resetData)
      });
      if (res.ok) {
        setMessage('Password reset successfully! Please log in.');
        setIsForgotPassword(false);
        setForgotPasswordStep(1);
      } else {
        const data = await res.json();
        setMessage(`Error: ${data.message}`);
      }
    }
  };
  const handleSubmit = async e => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/users/login' : '/api/users';
    try {
      const res = await fetch(`${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(isLogin ? {
          email: formData.email,
          password: formData.password
        } : formData)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Success! Welcome ${data.name}`);
        localStorage.setItem('userInfo', JSON.stringify(data));
        window.location.href = data.role === 'customer' ? '/' : `/dashboard/${data.role}`;
      } else {
        setMessage(`Error: ${data.message}`);
      }
    } catch (err) {
      setMessage('Network error. Please try again.');
    }
  };
  return <div className="animate-fade-in auth-container">
      <h2 className="auth-title">
        {isForgotPassword ? 'Reset Password' : (isLogin ? 'Sign In' : 'Create Account')}
      </h2>
      {message && <p style={{
      color: message.includes('Success') || message.includes('OTP sent') ? 'green' : 'var(--color-error)',
      textAlign: 'center',
      marginBottom: '1rem'
    }}>{message}</p>}

      {isForgotPassword ? (
        <form onSubmit={handleForgotPassword}>
          {forgotPasswordStep === 1 ? (
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-control" value={resetData.email} onChange={(e) => setResetData({...resetData, email: e.target.value})} required />
              <button type="submit" className="btn btn-primary auth-button" style={{marginTop: '1rem'}}>Send OTP</button>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>OTP</label>
                <input type="text" className="form-control" value={resetData.otp} onChange={(e) => setResetData({...resetData, otp: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" className="form-control" value={resetData.newPassword} onChange={(e) => setResetData({...resetData, newPassword: e.target.value})} required />
              </div>
              <button type="submit" className="btn btn-primary auth-button" style={{marginTop: '1rem'}}>Reset Password</button>
            </>
          )}
          <button type="button" onClick={() => setIsForgotPassword(false)} style={{marginTop: '1rem', background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', display: 'block', width: '100%', textAlign: 'center'}}>Back to Login</button>
        </form>
      ) : (
      <form onSubmit={handleSubmit}>
        {!isLogin && <>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Contact Number</label>
              <input type="tel" name="phone" className="form-control" value={formData.phone} onChange={handleChange} required placeholder="e.g. 03XXXXXXXXX" />
            </div>
          </>}
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required />
        </div>
        {!isLogin && <>
            <div style={{
          display: 'flex',
          gap: '1rem',
          width: '100%'
        }}>
              <div className="form-group" style={{
            flex: 1
          }}>
                <label>Gender</label>
                <select name="gender" className="form-control" value={formData.gender} onChange={handleChange} required>
                  <option value="" disabled>Select</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group" style={{
            flex: 1
          }}>
                <label>Preferred Language</label>
                <select name="language" className="form-control" value={formData.language} onChange={handleChange}>
                  <option value="English">English</option>
                  <option value="Urdu">Urdu</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Birthday (Optional)</label>
              <input type="date" name="birthday" className="form-control" value={formData.birthday} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Account Type</label>
              <select name="role" className="form-control" value={formData.role} onChange={handleChange}>
                <option value="customer">Shopper (Customer)</option>
                <option value="seller">Artisan (Seller)</option>
                <option value="admin">Platform Admin (Dev Mode)</option>
              </select>
            </div>
          </>}
        <button type="submit" className="btn btn-primary auth-button">
          {isLogin ? 'Sign In' : 'Register'}
        </button>

        {isLogin && (
          <button type="button" onClick={() => setIsForgotPassword(true)} style={{marginTop: '1rem', background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', display: 'block', width: '100%', textAlign: 'center'}}>
            Forgot Password?
          </button>
        )}
      </form>
      )}

      {!isForgotPassword && (
        <>
          <div style={{ margin: '1.5rem 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ flex: 1, height: '1px', background: '#ddd' }}></div>
            <span style={{ margin: '0 1rem', color: '#888' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: '#ddd' }}></div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setMessage('Google Sign-In Failed')}
            />
          </div>
        </>
      )}

      <div className="auth-switch">
        {isLogin ? "Don't have an account?" : "Already have an account?"}
        <button type="button" onClick={() => { setIsLogin(!isLogin); setIsForgotPassword(false); }}>
          {isLogin ? 'Sign Up' : 'Sign In'}
        </button>
      </div>
    </div>;
};

export default AuthPage;
