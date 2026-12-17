import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, Users, Search, MapPin, BarChart2, Box, Tag, AlertTriangle, XCircle, CheckCircle, Filter, Plus, Edit2, Trash2, Calendar, Download, User as UserIcon, Copy, MoreVertical, ArrowUp, ArrowDown, TrendingUp, RefreshCw, AlertCircle, Info, Zap, ChevronRight, ChevronDown, DollarSign, Briefcase } from 'lucide-react';
import { API_ENDPOINTS, getImageUrl, getAuthHeaders } from '../utils/apiConfig';

const AdminDashboard = () => {
  const [users, setUsers] = React.useState([]);
  const [products, setProducts] = React.useState([]);
  const [orders, setOrders] = React.useState([]);
  const [activeTab, setActiveTab] = React.useState('analytics');
  const [editingProductId, setEditingProductId] = React.useState(null);
  const [productData, setProductData] = React.useState({
    name: '', price: '', category: '', description: '', countInStock: 0, seoTags: '', metaDescription: ''
  });
  const [coupons, setCoupons] = React.useState([]);
  const [couponData, setCouponData] = React.useState({ code: '', discountPercentage: 0, expiryDate: '' });
  
  // UI states
  const [searchQuery, setSearchQuery] = React.useState('');
  const [productSort, setProductSort] = React.useState('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 12; // increased from 8
  const [ordersCurrentPage, setOrdersCurrentPage] = React.useState(1);
  const ordersPerPage = 10;
  const [couponsCurrentPage, setCouponsCurrentPage] = React.useState(1);
  const couponsPerPage = 4;
  
  // View All states
  const [showAllArtisans, setShowAllArtisans] = React.useState(false);
  const [showAllActivity, setShowAllActivity] = React.useState(false);
  const [revenueFilter, setRevenueFilter] = React.useState('This Year');
  
  // AI Audit states
  const [auditData, setAuditData] = React.useState(null);
  const [isAuditing, setIsAuditing] = React.useState(false);
  const [isGeneratingTags, setIsGeneratingTags] = React.useState(false);
  const [isRestocking, setIsRestocking] = React.useState(false);
  const [isFulfillingOrders, setIsFulfillingOrders] = React.useState(false);
  const [isOptimizingImages, setIsOptimizingImages] = React.useState(false);

  const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};
  
  const fetchUsers = () => fetch(API_ENDPOINTS.USERS, { headers: getAuthHeaders(userInfo.token) }).then(res => res.json()).then(data => setUsers(Array.isArray(data) ? data : [])).catch(console.error);
  const fetchProducts = () => fetch(API_ENDPOINTS.PRODUCTS).then(res => res.json()).then(data => setProducts(Array.isArray(data) ? data : [])).catch(console.error);
  const fetchOrders = () => fetch(API_ENDPOINTS.ORDERS_ALL, { headers: getAuthHeaders(userInfo.token) }).then(res => res.json()).then(data => setOrders(Array.isArray(data) ? data : [])).catch(console.error);
  const fetchCoupons = () => fetch(API_ENDPOINTS.COUPONS, { headers: getAuthHeaders(userInfo.token) }).then(res => res.json()).then(data => setCoupons(Array.isArray(data) ? data : [])).catch(console.error);

  React.useEffect(() => {
    if (userInfo?.token && userInfo.role === 'admin') {
      fetchUsers();
      fetchProducts();
      fetchOrders();
      fetchCoupons();
    }
  }, []);

  const runAIAudit = async () => {
    setIsAuditing(true);
    setAuditData(null);
    try {
      const res = await fetch(API_ENDPOINTS.ANALYTICS_AI_AUDIT, { 
        headers: getAuthHeaders(userInfo.token) 
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to fetch AI Audit');
      }
      setAuditData(data);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to generate AI Audit. Please check backend logs.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleGenerateMetaTags = async () => {
    setIsGeneratingTags(true);
    try {
      const res = await fetch(API_ENDPOINTS.PRODUCT_GENERATE_META, {
        method: 'POST',
        headers: getAuthHeaders(userInfo.token)
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchProducts(); // Refresh products in state if used
        runAIAudit(); // Automatically re-run audit to update score
      } else {
        alert(data.message || 'Error generating meta tags');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate meta tags.');
    } finally {
      setIsGeneratingTags(false);
    }
  };

  const handleRestockInventory = async () => {
    setIsRestocking(true);
    try {
      const res = await fetch(API_ENDPOINTS.PRODUCT_RESTOCK, {
        method: 'POST',
        headers: getAuthHeaders(userInfo.token)
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchProducts();
        runAIAudit(); // Re-run audit so the "Critical Inventory Management" issue disappears!
      } else {
        alert(data.message || 'Error restocking inventory');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to restock inventory.');
    } finally {
      setIsRestocking(false);
    }
  };

  const handleFulfillOrders = async () => {
    setIsFulfillingOrders(true);
    try {
      const res = await fetch(API_ENDPOINTS.ORDER_AUTO_FULFILL, {
        method: 'POST',
        headers: getAuthHeaders(userInfo.token)
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchOrders();
        runAIAudit();
      } else {
        alert(data.message || 'Error fulfilling orders');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to fulfill orders.');
    } finally {
      setIsFulfillingOrders(false);
    }
  };

  const handleOptimizeImages = async () => {
    setIsOptimizingImages(true);
    try {
      const res = await fetch(API_ENDPOINTS.PRODUCT_OPTIMIZE_IMAGES, {
        method: 'POST',
        headers: getAuthHeaders(userInfo.token)
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchProducts();
        runAIAudit();
      } else {
        alert(data.message || 'Error optimizing images');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to optimize images.');
    } finally {
      setIsOptimizingImages(false);
    }
  };

  const deleteUserHandler = async (id, role) => {
    if (role === 'admin') return alert('Cannot delete administrators.');
    if (window.confirm('Are you sure you want to completely remove this user from the platform?')) {
      try {
        const res = await fetch(API_ENDPOINTS.USER_PROFILE(id), { method: 'DELETE', headers: getAuthHeaders(userInfo.token) });
        if (res.ok) fetchUsers();
      } catch (err) { console.error(err); }
    }
  };

  const deleteProductHandler = async id => {
    if (window.confirm('Are you sure you want to globally delete this product?')) {
      try {
        const res = await fetch(API_ENDPOINTS.PRODUCT_DETAIL(id), { method: 'DELETE', headers: getAuthHeaders(userInfo.token) });
        if (res.ok) fetchProducts();
      } catch (err) { console.error(err); }
    }
  };

  const updateProductHandler = async e => {
    e.preventDefault();
    try {
      const formattedSeoTags = typeof productData.seoTags === 'string' ? productData.seoTags.split(',').map(t => t.trim()).filter(t => t) : productData.seoTags;
      const payload = { ...productData, seoTags: formattedSeoTags, image: '/uploads/placeholder.jpg' };
      if (editingProductId === 'new') {
        const createRes = await fetch(API_ENDPOINTS.PRODUCTS, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } });
        if (createRes.ok) {
          const createdProduct = await createRes.json();
          await fetch(API_ENDPOINTS.PRODUCT_DETAIL(createdProduct._id), { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }, body: JSON.stringify(payload) });
          alert('New product successfully created!');
        }
      } else {
        const res = await fetch(API_ENDPOINTS.PRODUCT_DETAIL(editingProductId), { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }, body: JSON.stringify(payload) });
        if (res.ok) alert('Product successfully updated!');
      }
      setEditingProductId(null);
      fetchProducts();
    } catch (err) { console.error(err); }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      const res = await fetch(API_ENDPOINTS.ORDER_STATUS(id), { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }, body: JSON.stringify({ status }) });
      if (res.ok) fetchOrders();
    } catch (err) { console.error(err); }
  };

  const createCouponHandler = async e => {
    e.preventDefault();
    try {
      const res = await fetch(API_ENDPOINTS.COUPONS, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }, body: JSON.stringify(couponData) });
      if (res.ok) {
        alert('Coupon created!');
        setCouponData({ code: '', discountPercentage: 0, expiryDate: '' });
        fetchCoupons();
      } else {
        const error = await res.json();
        alert(error.message);
      }
    } catch (err) { console.error(err); }
  };

  // --- Filtering & Pagination ---
  let filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  if (productSort === 'price-asc') filteredProducts.sort((a, b) => a.price - b.price);
  if (productSort === 'price-desc') filteredProducts.sort((a, b) => b.price - a.price);
  if (productSort === 'stock-asc') filteredProducts.sort((a, b) => a.countInStock - b.countInStock);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const paginatedOrders = orders.slice((ordersCurrentPage - 1) * ordersPerPage, ordersCurrentPage * ordersPerPage);
  const ordersTotalPages = Math.ceil(orders.length / ordersPerPage);

  const paginatedCoupons = coupons.slice((couponsCurrentPage - 1) * couponsPerPage, couponsCurrentPage * couponsPerPage);
  const couponsTotalPages = Math.ceil(coupons.length / couponsPerPage);

  // --- Analytics Data Computation (FULLY DYNAMIC) ---
  const totalRevenue = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);
  const totalOrdersCount = orders.length;
  const activeArtisansCount = users.filter(u => u.role === 'seller').length;
  const newUsersCount = users.length;

  const nowDt = new Date();
  const getMonthData = (items, isThisMonth) => items.filter(item => {
    if (!item.createdAt) return false;
    const d = new Date(item.createdAt);
    if (isThisMonth) {
      return d.getMonth() === nowDt.getMonth() && d.getFullYear() === nowDt.getFullYear();
    } else {
      return nowDt.getMonth() === 0 
        ? (d.getMonth() === 11 && d.getFullYear() === nowDt.getFullYear() - 1)
        : (d.getMonth() === nowDt.getMonth() - 1 && d.getFullYear() === nowDt.getFullYear());
    }
  });

  const calcIncrease = (current, previous) => previous > 0 ? ((current - previous) / previous * 100).toFixed(1) + '%' : '+100%';

  const thisMonthOrders = getMonthData(orders, true);
  const lastMonthOrders = getMonthData(orders, false);
  const revThisMonth = thisMonthOrders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);
  const revLastMonth = lastMonthOrders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);
  const revIncrease = calcIncrease(revThisMonth, revLastMonth);
  const ordersIncrease = calcIncrease(thisMonthOrders.length, lastMonthOrders.length);

  const thisMonthUsers = getMonthData(users, true);
  const lastMonthUsers = getMonthData(users, false);
  const usersIncrease = calcIncrease(thisMonthUsers.length, lastMonthUsers.length);
  const artisansIncrease = calcIncrease(thisMonthUsers.filter(u => u.role === 'seller').length, lastMonthUsers.filter(u => u.role === 'seller').length);

  const thisMonthProducts = getMonthData(products, true);
  const lastMonthProducts = getMonthData(products, false);
  const productsIncrease = calcIncrease(thisMonthProducts.length, lastMonthProducts.length);

  // 1. Line Chart Data
  let chartData = [];
  let xLabels = [];
  const now = new Date();

  if (revenueFilter === 'Last 7 Days') {
    chartData = Array(7).fill(0);
    xLabels = Array(7).fill('');
    for(let i=6; i>=0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      xLabels[6-i] = d.toLocaleDateString('en-US', {weekday: 'short'});
    }
    orders.forEach(o => {
      if (!o.createdAt) return;
      const d = new Date(o.createdAt);
      const diffDays = Math.floor((now - d) / (1000 * 3600 * 24));
      if (diffDays >= 0 && diffDays < 7) chartData[6 - diffDays] += o.totalPrice || 0;
    });
  } else if (revenueFilter === 'Last Month') {
    chartData = Array(4).fill(0);
    xLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    orders.forEach(o => {
      if (!o.createdAt) return;
      const d = new Date(o.createdAt);
      const diffDays = Math.floor((now - d) / (1000 * 3600 * 24));
      if (diffDays >= 0 && diffDays <= 30) {
        const week = Math.min(3, Math.floor(diffDays / 7));
        chartData[3 - week] += o.totalPrice || 0;
      }
    });
  } else {
    chartData = Array(12).fill(0);
    xLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    orders.forEach(o => {
      if (!o.createdAt) return;
      const date = new Date(o.createdAt);
      const diffMonths = (now.getFullYear() - date.getFullYear()) * 12 + now.getMonth() - date.getMonth();
      let include = false;
      if (revenueFilter === 'Last 6 Months' && diffMonths >= 0 && diffMonths < 6) include = true;
      else if (revenueFilter === 'This Year' && date.getFullYear() === now.getFullYear()) include = true;
      else if (revenueFilter === 'Last Year' && date.getFullYear() === now.getFullYear() - 1) include = true;
      if (include) chartData[date.getMonth()] += o.totalPrice || 0;
    });
  }
  const maxRevenue = Math.max(...chartData, 10);
  const gridMaxY = Math.ceil(maxRevenue / 400) * 400 || 400; // Snap to 400 multiples
  
  // Create SVG path for line chart
  let linePath = '';
  let areaPath = '';
  // calculate spacing based on number of points (7, 4, or 12)
  const xSpacing = chartData.length > 1 ? 750 / (chartData.length - 1) : 0;
  
  chartData.forEach((rev, i) => {
    const x = 20 + (i * xSpacing); // 800 width, padded
    const y = 200 - ((rev / gridMaxY) * 160); // Max height is 160 (from 200 to 40)
    if (i === 0) {
      linePath += `M${x},${y} `;
      areaPath += `M${x},${y} `;
    } else {
      linePath += `L${x},${y} `;
      areaPath += `L${x},${y} `;
    }
  });
  if (areaPath) areaPath += `L${20 + (chartData.length - 1)*xSpacing},200 L20,200 Z`;

  // 2. Categories Donut Data
  const categoryCounts = {};
  products.forEach(p => { 
    if (p.category) categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1; 
  });
  const totalCat = Object.values(categoryCounts).reduce((a,b)=>a+b, 0) || 1;
  const categoryEntries = Object.entries(categoryCounts).sort((a,b) => b[1]-a[1]).slice(0, 4);
  const donutColors = ['#E74C3C', '#F39C12', '#3498DB', '#9B59B6'];
  let cumulativePercent = 0;
  const donutData = categoryEntries.map((entry, index) => {
    const percent = (entry[1] / totalCat) * 100;
    const data = {
      name: entry[0],
      percent: Math.round(percent),
      dasharray: `${percent} ${100 - percent}`,
      dashoffset: -cumulativePercent + 25, // offset 25 to start at 12 o'clock
      color: donutColors[index]
    };
    cumulativePercent += percent;
    return data;
  });

  // 3. Status Overview Data
  const orderStatuses = { delivered: 0, pending: 0, processing: 0, cancelled: 0 };
  orders.forEach(o => { 
    if (o.status === 'delivered' || o.isDelivered) orderStatuses.delivered++;
    else if (o.status === 'pending') orderStatuses.pending++;
    else if (o.status === 'shipped') orderStatuses.processing++;
    else orderStatuses.cancelled++;
  });
  const totalStatus = Object.values(orderStatuses).reduce((a,b)=>a+b, 0) || 1;

  // 4. Artisans Table Data (WITH REAL RATINGS)
  const artisanStats = users.filter(u => u.role === 'seller').map(seller => {
    const sellerProducts = products.filter(p => p.user === seller._id);
    const sellerOrders = orders.filter(o => o.orderItems?.some(item => sellerProducts.some(sp => sp._id === item.product)));
    const sellerSales = sellerOrders.reduce((acc, o) => acc + o.totalPrice, 0);
    
    // Real Rating Calculation
    const ratedProducts = sellerProducts.filter(p => p.rating > 0);
    const avgRating = ratedProducts.length > 0 
      ? (ratedProducts.reduce((acc, p) => acc + p.rating, 0) / ratedProducts.length).toFixed(1)
      : 'Not Rated Yet';

    return { ...seller, totalSales: sellerSales, ordersCount: sellerOrders.length, productsCount: sellerProducts.length, rating: avgRating };
  }).sort((a, b) => b.totalSales - a.totalSales);
  
  const displayArtisans = showAllArtisans ? artisanStats : artisanStats.slice(0, 5);

  // 5. Recent Activity Feed
  const timeAgo = (dateStr) => {
    const date = new Date(dateStr);
    if (isNaN(date)) return 'recently';
    const diff = Math.floor((new Date() - date) / 60000);
    if (diff < 60) return `${diff} min ago`;
    const hrs = Math.floor(diff / 60);
    if (hrs < 24) return `${hrs} hr ago`;
    return `${Math.floor(hrs / 24)} days ago`;
  };

  const allActivity = [
    ...users.filter(u => u.createdAt).map(u => ({ type: 'user', title: `New user ${u.name.substring(0,12)} registered`, timeStr: u.createdAt, time: new Date(u.createdAt).getTime(), color: '#27AE60', bg: '#EAFAF1', icon: <UserIcon size={12} /> })),
    ...products.filter(p => p.createdAt).map(p => ({ type: 'product', title: `New product ${p.name.substring(0,10)}... added`, timeStr: p.createdAt, time: new Date(p.createdAt).getTime(), color: '#9B59B6', bg: '#F5EEF8', icon: <Box size={12} /> })),
    ...orders.filter(o => o.createdAt).map(o => ({ type: 'order', title: `Order #${o._id.substring(0,6)} placed`, timeStr: o.createdAt, time: new Date(o.createdAt).getTime(), color: '#3498DB', bg: '#EBF5FB', icon: <ShoppingBag size={12} /> }))
  ].sort((a, b) => b.time - a.time);

  const displayActivities = showAllActivity ? allActivity : allActivity.slice(0, 5);
  if (displayActivities.length === 0) {
      displayActivities.push({ type: 'system', title: 'System initialized', timeStr: new Date().toISOString(), time: Date.now(), color: '#7F8C8D', bg: '#f5f5f5', icon: <CheckCircle size={12} /> });
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', minHeight: 'calc(100vh - 70px)', backgroundColor: '#FBF8F6', fontFamily: 'Inter, sans-serif' }}>
      
      {/* LEFT SIDEBAR NAVIGATION */}
      <div style={{ width: '240px', backgroundColor: 'white', borderRight: '1px solid #eaeaea', display: 'flex', flexDirection: 'column', paddingTop: '1.5rem', flexShrink: 0, position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        {[
          { id: 'analytics', label: 'ANALYTICS', icon: <BarChart2 size={16} /> },
          { id: 'users', label: 'USER REGISTRY', icon: <Users size={16} /> },
          { id: 'products', label: 'PRODUCTS & SEO CONTROL', icon: <Box size={16} /> },
          { id: 'orders', label: 'PLATFORM ORDERS', icon: <ShoppingBag size={16} /> },
          { id: 'coupons', label: 'COUPONS', icon: <Tag size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.8rem',
              padding: '1rem 1.5rem',
              background: activeTab === tab.id ? '#FFF5F5' : 'transparent',
              color: activeTab === tab.id ? '#E74C3C' : '#555',
              border: 'none',
              borderLeft: activeTab === tab.id ? '4px solid #E74C3C' : '4px solid transparent',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
              textAlign: 'left'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
        
        <div style={{ marginTop: 'auto', padding: '1.5rem' }}>
          <button
            onClick={() => setActiveTab('ai-analytics')}
            style={{ width: '100%', padding: '0.8rem', backgroundColor: activeTab === 'ai-analytics' ? '#E74C3C' : '#FFF0F0', color: activeTab === 'ai-analytics' ? 'white' : '#E74C3C', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 'bold', transition: 'all 0.2s ease', fontSize: '0.85rem' }}
          >
            <TrendingUp size={16} /> AI Analytics
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', maxWidth: 'calc(100vw - 240px)' }}>
        
        {/* GLOBAL HEADER: "Admin Oversight Dashboard" (Matches Image 1 Request) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', backgroundColor: 'white', padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#FADBD8', color: '#E74C3C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BarChart2 size={20} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.2rem', color: '#2C3E50' }}>Admin Oversight Dashboard</h1>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#7F8C8D' }}>Manage users, oversee all orders, and optimize platform metrics.</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {/* 4 Mini Stat Cards from Image 1 */}
            <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid #eee', paddingRight: '1rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#7F8C8D' }}>Total Products</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2C3E50' }}>{products.length}</span>
                <Box size={14} style={{ color: '#E74C3C' }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid #eee', paddingRight: '1rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#7F8C8D' }}>Low Stock</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2C3E50' }}>{products.filter(p => p.countInStock > 0 && p.countInStock <= 5).length}</span>
                <AlertTriangle size={14} style={{ color: '#F39C12' }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid #eee', paddingRight: '1rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#7F8C8D' }}>Out of Stock</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2C3E50' }}>{products.filter(p => p.countInStock === 0).length}</span>
                <XCircle size={14} style={{ color: '#E74C3C' }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.75rem', color: '#7F8C8D' }}>Active Listings</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2C3E50' }}>{products.filter(p => p.countInStock > 0).length}</span>
                <CheckCircle size={14} style={{ color: '#27AE60' }} />
              </div>
            </div>
          </div>
        </div>

        {/* TAB CONTENT: AI ANALYTICS */}
        {activeTab === 'ai-analytics' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* AI Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', color: '#2C3E50', margin: '0 0 0.3rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><TrendingUp size={24} color="#E74C3C" /> AI SEO & Performance Dashboard</h2>
                <p style={{ color: '#7F8C8D', fontSize: '0.85rem', margin: 0 }}>Real-time AI audit of your marketplace for performance, SEO and user experience.</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: '#7F8C8D', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  Last Audit: {new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })} 
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#27AE60', fontWeight: 'bold', marginLeft: '0.5rem' }}><div style={{ width: 6, height: 6, backgroundColor: '#27AE60', borderRadius: '50%' }}></div> Completed</span>
                </div>
                <button onClick={runAIAudit} disabled={isAuditing} style={{ padding: '0.6rem 1rem', border: '1px solid #E74C3C', backgroundColor: isAuditing ? '#FFF0F0' : 'transparent', color: '#E74C3C', borderRadius: '6px', cursor: isAuditing ? 'not-allowed' : 'pointer', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.4rem', opacity: isAuditing ? 0.7 : 1 }}>
                  {isAuditing ? 'Auditing...' : 'Run New Audit'}
                </button>
              </div>
            </div>

            {isAuditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem', backgroundColor: 'white', borderRadius: '12px', border: '1px solid #eaeaea' }}>
                <RefreshCw size={40} color="#E74C3C" className="spin-animation" style={{ animation: 'spin 2s linear infinite', marginBottom: '1rem' }} />
                <h3 style={{ color: '#2C3E50', margin: '0 0 0.5rem 0' }}>AI is Analyzing Platform Data...</h3>
                <p style={{ color: '#7F8C8D', fontSize: '0.9rem', margin: 0 }}>Processing products, orders, and user metrics.</p>
                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
              </div>
            ) : auditData ? (
              <>
                {/* Score Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                  <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #E74C3C', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E74C3C' }}><TrendingUp size={20} /></div>
                      <div>
                        <div style={{ fontSize: '0.85rem', color: '#7F8C8D' }}>Performance Score</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#E74C3C' }}>{auditData.performanceScore}%</span>
                          <span style={{ fontSize: '0.7rem', backgroundColor: '#FFF0F0', color: '#E74C3C', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>Based on DB Metrics</span>
                        </div>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#555', margin: '0 0 0.8rem 0' }}>Optimize speed, Core Web Vitals and resource usage.</p>
                    <div style={{ width: '100%', height: '4px', backgroundColor: '#f0f0f0', borderRadius: '2px' }}><div style={{ width: `${auditData.performanceScore}%`, height: '100%', backgroundColor: '#E74C3C', borderRadius: '2px' }}></div></div>
                  </div>
                  
                  <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #F39C12', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F39C12' }}><Search size={20} /></div>
                      <div>
                        <div style={{ fontSize: '0.85rem', color: '#7F8C8D' }}>SEO Score</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#F39C12' }}>{auditData.seoScore}%</span>
                          <span style={{ fontSize: '0.7rem', backgroundColor: '#FEF5E7', color: '#F39C12', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>Based on DB Metrics</span>
                        </div>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#555', margin: '0 0 0.8rem 0' }}>Improve metadata, keywords and content structure.</p>
                    <div style={{ width: '100%', height: '4px', backgroundColor: '#f0f0f0', borderRadius: '2px' }}><div style={{ width: `${auditData.seoScore}%`, height: '100%', backgroundColor: '#F39C12', borderRadius: '2px' }}></div></div>
                  </div>

                  <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #27AE60', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#27AE60' }}><UserIcon size={20} /></div>
                      <div>
                        <div style={{ fontSize: '0.85rem', color: '#7F8C8D' }}>Accessibility Score</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27AE60' }}>{auditData.accessibilityScore}%</span>
                          <span style={{ fontSize: '0.7rem', backgroundColor: '#EAFAF1', color: '#27AE60', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>Based on DB Metrics</span>
                        </div>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#555', margin: '0 0 0.8rem 0' }}>Great! Your site is accessible to most users.</p>
                    <div style={{ width: '100%', height: '4px', backgroundColor: '#f0f0f0', borderRadius: '2px' }}><div style={{ width: `${auditData.accessibilityScore}%`, height: '100%', backgroundColor: '#27AE60', borderRadius: '2px' }}></div></div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                  {/* Left Main - Recommendations */}
                  <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', padding: '1.5rem' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: '#2C3E50' }}>Real-time AI Recommendations</h3>
                    <div style={{ display: 'flex', gap: '1.5rem', borderBottom: '1px solid #eaeaea', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                      <span style={{ paddingBottom: '0.5rem', borderBottom: '2px solid #E74C3C', color: '#E74C3C', fontWeight: 'bold', cursor: 'pointer' }}>All AI Recommendations ({auditData.recommendations?.length || 0})</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {(auditData.recommendations || []).map((item, i) => (
                        <div key={i} style={{ backgroundColor: item.bg, padding: '1rem', borderRadius: '8px', display: 'flex', gap: '1rem' }}>
                          <div style={{ color: item.color, marginTop: '2px' }}>
                            <AlertTriangle size={20} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                              <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#2C3E50' }}>{item.title}</h4>
                              <span style={{ fontSize: '0.7rem', color: item.color, backgroundColor: 'white', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>{item.tag}</span>
                            </div>
                            <p style={{ margin: '0 0 0.4rem 0', fontSize: '0.8rem', color: '#555' }}>{item.desc}</p>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: '#7F8C8D', fontStyle: 'italic' }}>{item.action}</p>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                            <MoreVertical size={16} color="#999" style={{ cursor: 'pointer' }} />
                            <button style={{ backgroundColor: 'white', color: '#E74C3C', border: '1px solid #FFF0F0', padding: '0.3rem 0.8rem', borderRadius: '4px', fontSize: '0.7rem', cursor: 'pointer' }}>View Details</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Sidebar */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', padding: '1.2rem' }}>
                      <h3 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: '#2C3E50', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>AI Suggestions Summary</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#E74C3C' }}><XCircle size={14}/> Critical Issues</span><span style={{ color: '#E74C3C', fontWeight: 'bold' }}>{auditData.recommendations?.filter(r => r.color === '#E74C3C').length || 0}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#F39C12' }}><AlertTriangle size={14}/> Warnings</span><span style={{ color: '#F39C12', fontWeight: 'bold' }}>{auditData.recommendations?.filter(r => r.color === '#F39C12').length || 0}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#3498DB' }}>Recommendations</span><span style={{ color: '#3498DB', fontWeight: 'bold' }}>{auditData.recommendations?.filter(r => r.color === '#3498DB').length || 0}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}><span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#27AE60' }}><CheckCircle size={14}/> Passed Checks</span><span style={{ color: '#27AE60', fontWeight: 'bold' }}>Active</span></div>
                      </div>
                    </div>

                    <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', padding: '1.2rem' }}>
                      <h3 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: '#2C3E50', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>Quick Actions</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <button 
                          onClick={handleRestockInventory}
                          disabled={isRestocking}
                          style={{ width: '100%', padding: '0.6rem', textAlign: 'left', backgroundColor: isRestocking ? '#FFF0F0' : 'transparent', border: '1px solid #eaeaea', borderRadius: '6px', fontSize: '0.85rem', color: isRestocking ? '#E74C3C' : '#2C3E50', cursor: isRestocking ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                          <Zap size={14} color="#E74C3C" /> {isRestocking ? 'Restocking Inventory...' : 'Restock Critical Inventory'}
                        </button>
                        <button 
                          onClick={handleGenerateMetaTags}
                          disabled={isGeneratingTags}
                          style={{ width: '100%', padding: '0.6rem', textAlign: 'left', backgroundColor: isGeneratingTags ? '#FEF5E7' : 'transparent', border: '1px solid #eaeaea', borderRadius: '6px', fontSize: '0.85rem', color: isGeneratingTags ? '#F39C12' : '#2C3E50', cursor: isGeneratingTags ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                          <Zap size={14} color="#F39C12" /> {isGeneratingTags ? 'AI Generating Tags...' : 'Generate Missing Meta Tags'}
                        </button>
                        <button 
                          onClick={handleFulfillOrders}
                          disabled={isFulfillingOrders}
                          style={{ width: '100%', padding: '0.6rem', textAlign: 'left', backgroundColor: isFulfillingOrders ? '#E8F8F5' : 'transparent', border: '1px solid #eaeaea', borderRadius: '6px', fontSize: '0.85rem', color: isFulfillingOrders ? '#1ABC9C' : '#2C3E50', cursor: isFulfillingOrders ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                          <Zap size={14} color="#1ABC9C" /> {isFulfillingOrders ? 'Fulfilling Orders...' : 'Auto-Fulfill Pending Orders'}
                        </button>
                        <button 
                          onClick={handleOptimizeImages}
                          disabled={isOptimizingImages}
                          style={{ width: '100%', padding: '0.6rem', textAlign: 'left', backgroundColor: isOptimizingImages ? '#EBF5FB' : 'transparent', border: '1px solid #eaeaea', borderRadius: '6px', fontSize: '0.85rem', color: isOptimizingImages ? '#3498DB' : '#2C3E50', cursor: isOptimizingImages ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                          <Zap size={14} color="#3498DB" /> {isOptimizingImages ? 'Optimizing Images...' : 'Optimize Images Automatically'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem', backgroundColor: 'white', borderRadius: '12px', border: '1px dashed #ccc' }}>
                <TrendingUp size={40} color="#ccc" style={{ marginBottom: '1rem' }} />
                <h3 style={{ color: '#777', margin: '0 0 0.5rem 0' }}>No Audit Data Available</h3>
                <p style={{ color: '#999', fontSize: '0.9rem', margin: 0 }}>Click "Run New Audit" to generate AI insights.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: ANALYTICS OVERVIEW */}
        {activeTab === 'analytics' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Top Stat Cards Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
              {[
                { title: 'Total Revenue', value: `Rs. ${totalRevenue.toLocaleString()}`, icon: <BarChart2 size={20} />, color: '#E74C3C', bg: '#FADBD8', increase: revIncrease },
                { title: 'Total Orders', value: totalOrdersCount, icon: <ShoppingBag size={20} />, color: '#E67E22', bg: '#FDEBD0', increase: ordersIncrease },
                { title: 'Active Artisans', value: activeArtisansCount, icon: <Users size={20} />, color: '#9B59B6', bg: '#F5EEF8', increase: artisansIncrease },
                { title: 'Products Listed', value: products.length, icon: <Box size={20} />, color: '#3498DB', bg: '#EBF5FB', increase: productsIncrease },
                { title: 'New Users', value: newUsersCount, icon: <UserIcon size={20} />, color: '#27AE60', bg: '#EAFAF1', increase: usersIncrease },
              ].map((stat, i) => {
                const isPositive = stat.increase.includes('+') || parseFloat(stat.increase) >= 0 || stat.increase === '100%';
                return (
                <div key={i} style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.2rem', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', marginBottom: '0.8rem' }}>
                    <div style={{ backgroundColor: stat.bg, color: stat.color, width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {stat.icon}
                    </div>
                    <div>
                      <div style={{ color: '#7F8C8D', fontSize: '0.8rem', fontWeight: '500', marginBottom: '0.2rem' }}>{stat.title}</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2C3E50' }}>{stat.value}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: '#7F8C8D' }}>
                    {isPositive ? <ArrowUp size={12} style={{ color: '#27AE60' }} /> : <ArrowDown size={12} style={{ color: '#E74C3C' }} />}
                    <span style={{ color: isPositive ? '#27AE60' : '#E74C3C', fontWeight: 'bold' }}>{stat.increase}</span> vs last month
                  </div>
                </div>
              )})}
            </div>

            {/* Second Row: Line Chart | Donut Chart | Recent Activity */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr', gap: '1.5rem' }}>
              
              {/* Monthly Sales Revenue (DYNAMIC SVG) */}
              <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.2rem', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0, color: '#2C3E50', fontSize: '1rem' }}>Monthly Sales Revenue</h3>
                  <select 
                    value={revenueFilter}
                    onChange={(e) => setRevenueFilter(e.target.value)}
                    style={{ padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid #eaeaea', color: '#7F8C8D', outline: 'none', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Last Month">Last Month</option>
                    <option value="Last 6 Months">Last 6 Months</option>
                    <option value="This Year">This Year</option>
                    <option value="Last Year">Last Year</option>
                  </select>
                </div>
                <div style={{ height: '180px', width: '100%', position: 'relative' }}>
                  <svg viewBox="0 0 800 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                    <defs>
                      <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E74C3C" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#E74C3C" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {[0, 50, 100, 150, 200].map((y, i) => (
                      <g key={i}>
                        <line x1="20" y1={y} x2="800" y2={y} stroke="#f0f0f0" strokeWidth="1" strokeDasharray="4 4" />
                        <text x="10" y={y + 4} fontSize="11" fill="#999" textAnchor="end">{y === 200 ? '0' : `Rs.${Math.round((200 - y) / 160 * gridMaxY)}`}</text>
                      </g>
                    ))}
                    {xLabels.map((label, i) => (
                      <text key={i} x={20 + (i * xSpacing)} y="215" fontSize="11" fill="#999" textAnchor="middle">{label}</text>
                    ))}
                    {/* Render dynamically calculated path */}
                    {linePath && <path d={linePath} fill="none" stroke="#E74C3C" strokeWidth="2.5" />}
                    {areaPath && <path d={areaPath} fill="url(#gradient)" />}
                    {/* Render dynamic points */}
                    {chartData.map((rev, i) => {
                      const x = 20 + (i * xSpacing);
                      const y = 200 - ((rev / gridMaxY) * 160);
                      return <circle key={i} cx={x} cy={y} r="4" fill="white" stroke="#E74C3C" strokeWidth="2" />;
                    })}
                  </svg>
                </div>
              </div>

              {/* Top Selling Categories (DYNAMIC Donut) */}
              <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.2rem', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <h3 style={{ margin: '0 0 1rem 0', color: '#2C3E50', fontSize: '1rem' }}>Top Selling Categories</h3>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', height: '180px' }}>
                  {/* Fixed clipping by adjusting viewBox from 36 36 to 44 44 and centering */}
                  <div style={{ position: 'relative', width: '130px', height: '130px', flexShrink: 0 }}>
                    <svg viewBox="0 0 44 44" style={{ width: '100%', height: '100%' }}>
                      {donutData.length > 0 ? donutData.map((slice, i) => (
                        <path 
                          key={i} 
                          d="M22 6.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                          fill="none" 
                          stroke={slice.color} 
                          strokeWidth="6" 
                          strokeDasharray={slice.dasharray} 
                          strokeDashoffset={slice.dashoffset} 
                        />
                      )) : (
                        <path d="M22 6.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#eaeaea" strokeWidth="6" />
                      )}
                    </svg>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: '0.65rem', color: '#7F8C8D' }}>Total Products</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#2C3E50' }}>{products.length}</span>
                    </div>
                  </div>
                  {/* Dynamic Legend */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1, overflow: 'hidden' }}>
                    {donutData.length > 0 ? donutData.map((slice, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#555', whiteSpace: 'nowrap' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: slice.color, flexShrink: 0 }}></div> 
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{slice.name || 'Uncategorized'}</span>
                        <span style={{ marginLeft: 'auto', fontWeight: '600' }}>({slice.percent}%)</span>
                      </div>
                    )) : (
                      <div style={{ fontSize: '0.75rem', color: '#999' }}>No data</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Activity Vertical Feed */}
              <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.2rem', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', maxHeight: '250px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0, color: '#2C3E50', fontSize: '1rem' }}>Recent Activity</h3>
                  {allActivity.length > 5 && (
                    <button onClick={() => setShowAllActivity(!showAllActivity)} style={{ border: 'none', background: 'none', color: '#E74C3C', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                      {showAllActivity ? 'Show Less' : 'View All'}
                    </button>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {displayActivities.map((act, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                      <div style={{ backgroundColor: act.bg, color: act.color, width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                        {act.icon}
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.8rem', color: '#2C3E50', lineHeight: '1.3', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{act.title}</div>
                        <div style={{ fontSize: '0.7rem', color: '#999', marginTop: '0.1rem' }}>{timeAgo(act.timeStr)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Third Row: Status Progress Bars | Top Artisans Table */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
              
              {/* Order Status Overview */}
              <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.2rem', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ margin: '0 0 1.2rem 0', color: '#2C3E50', fontSize: '1rem' }}>Order Status Overview</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                  {[
                    { label: 'Delivered', value: orderStatuses.delivered, color: '#27AE60' },
                    { label: 'Pending', value: orderStatuses.pending, color: '#F39C12' },
                    { label: 'Processing', value: orderStatuses.processing, color: '#3498DB' },
                    { label: 'Cancelled', value: orderStatuses.cancelled, color: '#E74C3C' }
                  ].map((stat, i) => {
                    const percentage = Math.round((stat.value / totalStatus) * 100) || 0;
                    return (
                      <div key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem', color: '#2C3E50' }}>
                          <span>{stat.label}</span>
                          <span style={{ fontWeight: 'bold' }}>{percentage}%</span>
                        </div>
                        <div style={{ width: '100%', height: '6px', backgroundColor: '#f0f0f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${percentage}%`, height: '100%', backgroundColor: stat.color, borderRadius: '3px' }}></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Top Performing Artisans */}
              <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.2rem', border: '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', maxHeight: '350px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0, color: '#2C3E50', fontSize: '1rem' }}>Top Performing Artisans</h3>
                  {artisanStats.length > 5 && (
                    <button onClick={() => setShowAllArtisans(!showAllArtisans)} style={{ border: 'none', background: '#FFF0F0', color: '#E74C3C', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                      {showAllArtisans ? 'Show Less' : 'View All'}
                    </button>
                  )}
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '400px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f9f9f9', borderBottom: '1px solid #eaeaea', textAlign: 'left' }}>
                        <th style={{ padding: '0.6rem 0.5rem', fontSize: '0.75rem', color: '#7F8C8D', fontWeight: '600' }}>#</th>
                        <th style={{ padding: '0.6rem 0.5rem', fontSize: '0.75rem', color: '#7F8C8D', fontWeight: '600' }}>Artisan</th>
                        <th style={{ padding: '0.6rem 0.5rem', fontSize: '0.75rem', color: '#7F8C8D', fontWeight: '600' }}>Total Sales</th>
                        <th style={{ padding: '0.6rem 0.5rem', fontSize: '0.75rem', color: '#7F8C8D', fontWeight: '600' }}>Orders</th>
                        <th style={{ padding: '0.6rem 0.5rem', fontSize: '0.75rem', color: '#7F8C8D', fontWeight: '600' }}>Products</th>
                        <th style={{ padding: '0.6rem 0.5rem', fontSize: '0.75rem', color: '#7F8C8D', fontWeight: '600' }}>Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayArtisans.map((artisan, i) => (
                        <tr key={artisan._id || i} style={{ borderBottom: '1px solid #eaeaea' }}>
                          <td style={{ padding: '0.8rem 0.5rem', fontSize: '0.8rem', color: '#2C3E50' }}>{i + 1}</td>
                          <td style={{ padding: '0.8rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                            <div style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: '#FADBD8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E74C3C' }}>
                              <UserIcon size={12} />
                            </div>
                            <span style={{ fontSize: '0.8rem', color: '#2C3E50', fontWeight: '500' }}>{artisan.name}</span>
                          </td>
                          <td style={{ padding: '0.8rem 0.5rem', fontSize: '0.8rem', color: '#2C3E50' }}>Rs. {artisan.totalSales.toLocaleString()}</td>
                          <td style={{ padding: '0.8rem 0.5rem', fontSize: '0.8rem', color: '#2C3E50' }}>{artisan.ordersCount}</td>
                          <td style={{ padding: '0.8rem 0.5rem', fontSize: '0.8rem', color: '#2C3E50' }}>{artisan.productsCount}</td>
                          <td style={{ padding: '0.8rem 0.5rem' }}>
                            {artisan.rating === 'Not Rated Yet' ? (
                              <span style={{ fontSize: '0.75rem', color: '#999' }}>Not Rated Yet</span>
                            ) : (
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', backgroundColor: '#EAFAF1', color: '#27AE60', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                ★ {artisan.rating}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                      {artisanStats.length === 0 && (
                        <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center', color: '#999', fontSize: '0.85rem' }}>No artisans found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', border: '1px solid #eaeaea' }}>
            {editingProductId ? (
              <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>{editingProductId === 'new' ? 'Add New Product' : 'Edit SEO & Details'}</h3>
                <form onSubmit={updateProductHandler}>
                  <div className="form-group"><label>Product Name</label><input type="text" className="form-control" value={productData.name} onChange={e => setProductData({ ...productData, name: e.target.value })} required /></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group"><label>Price (Rs)</label><input type="number" className="form-control" value={productData.price} onChange={e => setProductData({ ...productData, price: e.target.value })} required /></div>
                    <div className="form-group"><label>Stock</label><input type="number" className="form-control" value={productData.countInStock} onChange={e => setProductData({ ...productData, countInStock: Number(e.target.value) })} required /></div>
                  </div>
                  <div className="form-group"><label>Category Tags</label><input type="text" className="form-control" value={productData.category} onChange={e => setProductData({ ...productData, category: e.target.value })} required /></div>
                  <div className="form-group">
                    <label>Description & Details</label>
                    <textarea className="form-control" rows="3" value={productData.description} onChange={e => setProductData({ ...productData, description: e.target.value })} required></textarea>
                  </div>
                  <div className="form-group">
                    <label>SEO Meta Description</label>
                    <textarea className="form-control" rows="2" placeholder="Brief summary for search engines" value={productData.metaDescription} onChange={e => setProductData({ ...productData, metaDescription: e.target.value })}></textarea>
                  </div>
                  <div className="form-group">
                    <label>SEO Tags / Keywords (comma separated)</label>
                    <input type="text" className="form-control" placeholder="handmade, wood, table" value={productData.seoTags} onChange={e => setProductData({ ...productData, seoTags: e.target.value })} />
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editingProductId === 'new' ? 'Create Product' : 'Save Override'}</button>
                    <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setEditingProductId(null)}>Cancel</button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <div>
                    <h2 style={{ margin: '0 0 0.2rem 0', color: '#2C3E50', fontSize: '1.2rem' }}>Product Directory ({filteredProducts.length})</h2>
                    <p style={{ margin: 0, color: '#7F8C8D', fontSize: '0.85rem' }}>Manage your products, stock levels, and SEO settings.</p>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                      <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} style={{ padding: '0.5rem 1rem 0.5rem 2rem', borderRadius: '6px', border: '1px solid #ddd', outline: 'none', width: '200px', fontSize: '0.85rem' }} />
                    </div>
                    <select value={productSort} onChange={(e) => setProductSort(e.target.value)} style={{ padding: '0.5rem 1rem', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '6px', outline: 'none', cursor: 'pointer', color: '#333', fontSize: '0.85rem' }}>
                      <option value="">Filter / Sort</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="stock-asc">Stock: Low to High</option>
                    </select>
                    <button onClick={() => { setEditingProductId('new'); setProductData({ name: '', price: '', category: '', description: '', countInStock: 0, seoTags: '', metaDescription: '' }); }} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', backgroundColor: '#E74C3C', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'white', fontWeight: 'bold', fontSize: '0.85rem' }}>
                      <Plus size={14} /> Add Product
                    </button>
                  </div>
                </div>

                {/* Fixed grid clipping by using auto-fill minmax */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.2rem', marginBottom: '1.5rem' }}>
                  {paginatedProducts.map(p => (
                    <div key={p._id} style={{ display: 'flex', flexDirection: 'column', border: '1px solid #eaeaea', borderRadius: '10px', padding: '1rem', backgroundColor: 'white', gap: '0.8rem' }}>
                      <div style={{ display: 'flex', gap: '0.8rem' }}>
                        <img src={getImageUrl(p.image)} alt={p.name} style={{ width: '70px', height: '90px', objectFit: 'cover', borderRadius: '6px', backgroundColor: '#f5f5f5' }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{ margin: '0 0 0.2rem 0', fontSize: '0.9rem', color: '#2C3E50', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</h4>
                          <div style={{ fontSize: '0.75rem', color: '#7F8C8D', marginBottom: '0.4rem' }}>{p.category}</div>
                          <div style={{ fontSize: '0.85rem', color: '#333', fontWeight: 'bold', marginBottom: '0.6rem' }}>Rs. {p.price}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
                            <span style={{ padding: '0.2rem 0.4rem', borderRadius: '4px', fontWeight: 'bold', backgroundColor: p.countInStock > 0 ? '#E8F8F5' : '#FDEDEC', color: p.countInStock > 0 ? '#27AE60' : '#E74C3C' }}>
                              {p.countInStock > 0 ? 'In Stock' : 'Out of Stock'}
                            </span>
                            <span style={{ color: '#7F8C8D' }}>{p.countInStock || 0} unit(s)</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                        <button style={{ flex: 1, padding: '0.4rem', border: '1px solid #eaeaea', borderRadius: '6px', backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.8rem', color: '#333' }}
                          onClick={() => { setEditingProductId(p._id); setProductData({ name: p.name, price: p.price, category: p.category, description: p.description, countInStock: p.countInStock || 0, seoTags: p.seoTags ? p.seoTags.join(', ') : '', metaDescription: p.metaDescription || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                          <Edit2 size={12} /> Edit
                        </button>
                        <button style={{ flex: 1, padding: '0.4rem', border: '1px solid #FADBD8', borderRadius: '6px', backgroundColor: '#FDEDEC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.8rem', color: '#E74C3C' }}
                          onClick={() => deleteProductHandler(p._id)}>
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eaeaea', paddingTop: '1rem' }}>
                  <div style={{ fontSize: '0.8rem', color: '#7F8C8D' }}>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length}</div>
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #eaeaea', backgroundColor: 'white', borderRadius: '4px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>&lt;</button>
                    {[...Array(totalPages)].map((_, i) => (
                      <button key={i} onClick={() => setCurrentPage(i + 1)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #eaeaea', backgroundColor: currentPage === i + 1 ? '#FADBD8' : 'white', color: currentPage === i + 1 ? '#E74C3C' : '#333', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>{i + 1}</button>
                    ))}
                    <button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => p + 1)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #eaeaea', backgroundColor: 'white', borderRadius: '4px', cursor: currentPage === totalPages || totalPages === 0 ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>&gt;</button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', border: '1px solid #eaeaea' }}>
            <h2 style={{ margin: '0 0 1rem 0', color: '#2C3E50', fontSize: '1.2rem' }}>Platform User Registry ({users.length})</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                <thead>
                  <tr style={{ textAlign: 'left', backgroundColor: '#f9f9f9', borderBottom: '1px solid #eaeaea' }}>
                    <th style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#555' }}>Name</th>
                    <th style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#555' }}>Email</th>
                    <th style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#555' }}>Role</th>
                    <th style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#555' }}>Registered</th>
                    <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.85rem', color: '#555' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} style={{ borderBottom: '1px solid #eaeaea' }}>
                      <td style={{ padding: '0.8rem', fontWeight: '500', fontSize: '0.9rem' }}>{u.name}</td>
                      <td style={{ padding: '0.8rem', color: '#3498DB', fontSize: '0.9rem' }}>{u.email}</td>
                      <td style={{ padding: '0.8rem', textTransform: 'capitalize' }}>
                        <span style={{ padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600', backgroundColor: u.role === 'admin' ? '#D5F5E3' : u.role === 'seller' ? '#FCF3CF' : '#EAECEE', color: u.role === 'admin' ? '#27AE60' : u.role === 'seller' ? '#F39C12' : '#7F8C8D' }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem', fontSize: '0.9rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                        <button style={{ padding: '0.3rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem', cursor: u.role === 'admin' ? 'not-allowed' : 'pointer', border: '1px solid #FADBD8', backgroundColor: u.role === 'admin' ? '#f5f5f5' : '#FDEDEC', color: u.role === 'admin' ? '#ccc' : '#E74C3C' }} disabled={u.role === 'admin'} onClick={() => deleteUserHandler(u._id, u.role)}>
                          Revoke Access
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', border: '1px solid #eaeaea' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ margin: '0 0 0.2rem 0', color: '#2C3E50', fontSize: '1.2rem' }}>Global Orders Log ({orders.length})</h2>
                <p style={{ margin: 0, color: '#7F8C8D', fontSize: '0.85rem' }}>Monitor and manage all platform orders in real-time.</p>
              </div>
              <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.8rem', border: '1px solid #eaeaea', borderRadius: '6px', backgroundColor: 'white', color: '#333', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <Calendar size={14} /> This Month <ChevronDown size={12} />
                </button>
                <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', backgroundColor: '#E74C3C', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'white', fontWeight: 'bold', fontSize: '0.85rem' }}>
                  <Download size={14} /> Export
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                <thead>
                  <tr style={{ textAlign: 'left', backgroundColor: '#f9f9f9', borderTop: '1px solid #eaeaea', borderBottom: '1px solid #eaeaea' }}>
                    <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Order ID</th>
                    <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Customer</th>
                    <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Date</th>
                    <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Total</th>
                    <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Status Control</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedOrders.map(order => {
                    const date = new Date(order.createdAt);
                    const statusColors = { pending: { bg: '#FEF5E7', text: '#E67E22' }, shipped: { bg: '#EAFAF1', text: '#27AE60' }, delivered: { bg: '#EAFAF1', text: '#27AE60' } };
                    const currentStatus = statusColors[order.status] || statusColors.pending;

                    return (
                      <tr key={order._id} style={{ borderBottom: '1px solid #eaeaea' }}>
                        <td style={{ padding: '0.8rem 0.5rem' }}>
                          <div style={{ color: '#2C3E50', fontWeight: '500', fontSize: '0.85rem' }}>{order._id.substring(0, 8)}</div>
                        </td>
                        <td style={{ padding: '0.8rem 0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#FADBD8', color: '#E74C3C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <UserIcon size={12} />
                            </div>
                            <div>
                              <div style={{ color: '#2C3E50', fontWeight: '500', fontSize: '0.85rem' }}>{order.user?.name || 'Unknown'}</div>
                              <div style={{ color: '#7F8C8D', fontSize: '0.75rem', textTransform: 'capitalize' }}>{order.user?.role || 'Guest'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '0.8rem 0.5rem' }}>
                          <div style={{ color: '#2C3E50', fontSize: '0.85rem' }}>{date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}</div>
                          <div style={{ color: '#7F8C8D', fontSize: '0.75rem' }}>{date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                        </td>
                        <td style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold', color: '#2C3E50', fontSize: '0.85rem' }}>Rs. {order.totalPrice}</td>
                        <td style={{ padding: '0.8rem 0.5rem' }}>
                          <div style={{ position: 'relative', display: 'inline-block' }}>
                            <select value={order.status} onChange={e => updateOrderStatus(order._id, e.target.value)} style={{ appearance: 'none', backgroundColor: currentStatus.bg, color: currentStatus.text, border: 'none', padding: '0.3rem 1.8rem 0.3rem 0.8rem', borderRadius: '12px', fontWeight: '600', fontSize: '0.8rem', outline: 'none', cursor: 'pointer' }}>
                              <option value="pending">Pending</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                            </select>
                            <ChevronDown size={12} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', color: currentStatus.text, pointerEvents: 'none' }} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
              <div style={{ fontSize: '0.8rem', color: '#7F8C8D' }}>Showing {(ordersCurrentPage - 1) * ordersPerPage + 1} to {Math.min(ordersCurrentPage * ordersPerPage, orders.length)} of {orders.length}</div>
              <div style={{ display: 'flex', gap: '0.3rem' }}>
                <button disabled={ordersCurrentPage === 1} onClick={() => setOrdersCurrentPage(p => p - 1)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #eaeaea', backgroundColor: 'white', borderRadius: '4px', cursor: ordersCurrentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>&lt;</button>
                <button style={{ padding: '0.3rem 0.6rem', border: '1px solid #eaeaea', backgroundColor: '#FADBD8', color: '#E74C3C', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>{ordersCurrentPage}</button>
                <button disabled={ordersCurrentPage === ordersTotalPages || ordersTotalPages === 0} onClick={() => setOrdersCurrentPage(p => p + 1)} style={{ padding: '0.3rem 0.6rem', border: '1px solid #eaeaea', backgroundColor: 'white', borderRadius: '4px', cursor: ordersCurrentPage === ordersTotalPages || ordersTotalPages === 0 ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>&gt;</button>
              </div>
            </div>
          </div>
        )}

        {/* COUPONS TAB */}
        {activeTab === 'coupons' && (
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 500px', backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', border: '1px solid #eaeaea' }}>
              <h2 style={{ margin: '0 0 0.2rem 0', color: '#2C3E50', fontSize: '1.2rem' }}>Active Coupons</h2>
              <p style={{ margin: '0 0 1.5rem 0', color: '#7F8C8D', fontSize: '0.85rem' }}>View and manage all active discount coupons.</p>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '400px' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', backgroundColor: '#f9f9f9', borderTop: '1px solid #eaeaea', borderBottom: '1px solid #eaeaea' }}>
                      <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Code</th>
                      <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Discount</th>
                      <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Expiry</th>
                      <th style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedCoupons.map(c => (
                      <tr key={c._id} style={{ borderBottom: '1px solid #eaeaea' }}>
                        <td style={{ padding: '0.8rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '20px', height: '20px', borderRadius: '4px', backgroundColor: '#FADBD8', color: '#E74C3C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Tag size={10} style={{ transform: 'rotate(45deg)' }} />
                          </div>
                          <span style={{ fontWeight: '600', color: '#2C3E50', fontSize: '0.85rem' }}>{c.code}</span>
                        </td>
                        <td style={{ padding: '0.8rem 0.5rem', fontWeight: 'bold', color: '#27AE60', fontSize: '0.85rem' }}>{c.discountPercentage}%</td>
                        <td style={{ padding: '0.8rem 0.5rem', color: '#2C3E50', fontSize: '0.85rem' }}>{new Date(c.expiryDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}</td>
                        <td style={{ padding: '0.8rem 0.5rem' }}>
                          <span style={{ padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600', backgroundColor: c.isActive ? '#EAFAF1' : '#FDEDEC', color: c.isActive ? '#27AE60' : '#E74C3C' }}>
                            {c.isActive ? 'Active' : 'Expired'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ flex: '1 1 300px', backgroundColor: '#FAFAFA', padding: '1.5rem', borderRadius: '12px', border: '1px solid #eaeaea', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#2C3E50', fontSize: '1.1rem' }}>Create Coupon</h3>
              <p style={{ margin: '0 0 1.5rem 0', color: '#7F8C8D', fontSize: '0.8rem' }}>Add a new coupon to offer discounts to customers.</p>
              
              <form onSubmit={createCouponHandler}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#2C3E50', fontSize: '0.85rem' }}>Coupon Code</label>
                  <input type="text" className="form-control" placeholder="SUMMER10" value={couponData.code} onChange={e => setCouponData({ ...couponData, code: e.target.value })} required style={{ width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '6px', outline: 'none', fontSize: '0.85rem' }} />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#2C3E50', fontSize: '0.85rem' }}>Discount (%)</label>
                  <div style={{ position: 'relative' }}>
                    <input type="number" className="form-control" value={couponData.discountPercentage} onChange={e => setCouponData({ ...couponData, discountPercentage: Number(e.target.value) })} required style={{ width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '6px', outline: 'none', fontSize: '0.85rem' }} />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#2C3E50', fontSize: '0.85rem' }}>Expiry Date</label>
                  <input type="date" className="form-control" value={couponData.expiryDate} onChange={e => setCouponData({ ...couponData, expiryDate: e.target.value })} required style={{ width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '6px', outline: 'none', fontSize: '0.85rem' }} />
                </div>
                <button type="submit" style={{ width: '100%', padding: '0.8rem', backgroundColor: '#E74C3C', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <Plus size={14} /> Create Coupon
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
