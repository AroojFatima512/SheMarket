import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import AIOptimizationSuggestions from '../components/AIOptimizationSuggestions';


const SellerDashboard = () => {
  const [productData, setProductData] = React.useState({
    name: '',
    price: '',
    category: '',
    description: '',
    countInStock: 0,
    seoTags: '',
    metaDescription: ''
  });
  const [image, setImage] = React.useState('');
  const [uploading, setUploading] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [orders, setOrders] = React.useState([]);
  const [activeProducts, setActiveProducts] = React.useState([]);
  const [activeTab, setActiveTab] = React.useState('create'); // 'create', 'inventory', 'profile'
  const [editingProductId, setEditingProductId] = React.useState(null);
  const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};
  const [profileData, setProfileData] = React.useState({
    businessName: userInfo.businessName || '',
    skills: userInfo.skills ? userInfo.skills.join(', ') : ''
  });
  const fetchOrders = () => {
    fetch('/api/orders/seller', {
      headers: {
        Authorization: `Bearer ${userInfo.token}`
      }
    }).then(res => res.json()).then(data => setOrders(Array.isArray(data) ? data : [])).catch(err => console.error(err));
  };
  const fetchMyProducts = () => {
    fetch('/api/products/myproducts', {
      headers: {
        Authorization: `Bearer ${userInfo.token}`
      }
    }).then(res => res.json()).then(data => setActiveProducts(Array.isArray(data) ? data : [])).catch(err => console.error(err));
  };
  React.useEffect(() => {
    if (userInfo?.token) {
      fetchOrders();
      fetchMyProducts();
    }
  }, []);
  const deleteProductHandler = async id => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        const res = await fetch(`/api/products/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${userInfo.token}`
          }
        });
        if (res.ok) fetchMyProducts();
      } catch (err) {
        console.error(err);
      }
    }
  };
  const editProductHandler = product => {
    setProductData({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description,
      countInStock: product.countInStock || 0,
      seoTags: product.seoTags ? product.seoTags.join(', ') : '',
      metaDescription: product.metaDescription || ''
    });
    setImage(product.image);
    setEditingProductId(product._id);
    setActiveTab('create');
  };
  const updateOrderStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        },
        body: JSON.stringify({
          status
        })
      });
      if (res.ok) fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };
  const uploadFileHandler = async e => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.text();
      setImage(data);
      setUploading(false);
    } catch (error) {
      console.error(error);
      setUploading(false);
    }
  };
  const submitHandler = async e => {
    e.preventDefault();
    try {
      const formattedSeoTags = productData.seoTags.split(',').map(t => t.trim()).filter(t => t);
      const payload = { ...productData, seoTags: formattedSeoTags, image };
      
      if (editingProductId) {
        // Updating an existing product explicitly
        const res = await fetch(`/api/products/${editingProductId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo?.token}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          setMessage('Listing successfully updated!');
          setProductData({
            name: '',
            price: '',
            category: '',
            description: '',
            countInStock: 0,
            seoTags: '',
            metaDescription: ''
          });
          setImage('');
          setEditingProductId(null);
          fetchMyProducts();
          setActiveTab('inventory');
        }
      } else {
        // Creating a new product
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo?.token}`
          }
        });
        if (res.ok) {
          const createdProduct = await res.json();
          await fetch(`/api/products/${createdProduct._id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${userInfo?.token}`
            },
            body: JSON.stringify(payload)
          });
          setMessage('Product successfully created & published!');
          setProductData({
            name: '',
            price: '',
            category: '',
            description: '',
            countInStock: 0,
            seoTags: '',
            metaDescription: ''
          });
          setImage('');
          fetchMyProducts();
        }
      }
    } catch (error) {
      setMessage('Error processing listing');
    }
  };
  const updateProfileHandler = async e => {
    e.preventDefault();
    try {
      const skillsArray = profileData.skills.split(',').map(s => s.trim()).filter(s => s);
      const res = await fetch(`/api/users/profile/sync`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` },
        body: JSON.stringify({ profileDetails: { businessName: profileData.businessName, skills: skillsArray } })
      });
      if (res.ok) {
        alert('Seller profile successfully updated!');
        const updated = { ...userInfo, businessName: profileData.businessName, skills: skillsArray };
        localStorage.setItem('userInfo', JSON.stringify(updated));
      } else {
        alert('Failed to update profile');
      }
    } catch (err) { console.error(err); }
  };
  return <div className="animate-fade-in" style={{
    display: 'grid',
    gap: '2rem',
    gridTemplateColumns: '1fr 2fr'
  }}>
      <div className="hero" style={{
      backgroundColor: '#F7D1CD',
      margin: 0,
      padding: '2rem',
      alignSelf: 'start'
    }}>
        <h2>Seller Dashboard</h2>
        <p>Manage your artisanal products.</p>
        <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        marginTop: '2rem'
      }}>
          <button className={`btn ${activeTab === 'create' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => {
          setActiveTab('create');
          setEditingProductId(null);
          setProductData({
            name: '',
            price: '',
            category: '',
            description: '',
            countInStock: 0
          });
          setImage('');
          setMessage('');
        }} style={{
          width: '100%'
        }}>Add New Product</button>
          <button className={`btn ${activeTab === 'inventory' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('inventory')} style={{
          width: '100%'
        }}>Active Listings ({activeProducts.length})</button>
          <button className={`btn ${activeTab === 'ai-suggestions' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('ai-suggestions')} style={{
          width: '100%'
        }}>AI Insights & SEO</button>
          <button className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('profile')} style={{
          width: '100%'
        }}>Seller Profile</button>
        </div>

        <h3 style={{
        marginTop: '2.5rem',
        marginBottom: '1rem'
      }}>Fulfillment Queue ({orders.length})</h3>
        <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.8rem'
      }}>
          {orders.map(order => <div key={order._id} style={{
          backgroundColor: 'white',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px solid #ddd',
          fontSize: '0.9rem'
        }}>
              <div style={{
            fontWeight: 'bold',
            marginBottom: '0.5rem'
          }}>Order ID: {order._id.substring(0, 8)}</div>
              <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.5rem'
          }}>
                <span>Status: <span style={{
                color: order.status === 'delivered' ? 'green' : 'orange',
                fontWeight: 'bold'
              }}>{order.status.toUpperCase()}</span></span>
                <select value={order.status} onChange={e => updateOrderStatus(order._id, e.target.value)} style={{
              padding: '0.2rem',
              fontSize: '0.8rem'
            }}>
                  <option value="pending">Pending</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>
              <div style={{ marginTop: '0.8rem', borderTop: '1px dashed #ccc', paddingTop: '0.5rem' }}>
                <strong>Products Ordered:</strong>
                <ul style={{ paddingLeft: '1.2rem', margin: '0.5rem 0', color: '#555' }}>
                  {order.orderItems && order.orderItems.map((item, idx) => (
                    <li key={idx}>
                      {item.qty}x {item.name} - Rs. {item.price * item.qty}
                    </li>
                  ))}
                </ul>
                <div style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>
                  Your Revenue: Rs. {order.sellerTotal || 0}
                </div>
              </div>
            </div>)}
        </div>
      </div>
      
      <div className="auth-container" style={{
      margin: 0,
      maxWidth: '100%'
    }}>
        {activeTab === 'ai-suggestions' && (
          <AIOptimizationSuggestions products={activeProducts} isSeller={true} />
        )}
        {activeTab === 'create' ? <>
            <h3 className="auth-title" style={{
          fontSize: '1.5rem',
          textAlign: 'left'
        }}>{editingProductId ? 'Edit Specific Listing' : 'Create New Listing'}</h3>
            {message && <p style={{
          color: 'green',
          marginBottom: '1rem'
        }}>{message}</p>}
            
            <form onSubmit={submitHandler}>
          <div className="form-group">
            <label>Product Title</label>
            <input type="text" className="form-control" value={productData.name} onChange={e => setProductData({
              ...productData,
              name: e.target.value
            })} required />
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '1rem'
          }}>
            <div className="form-group">
              <label>Price (PKR)</label>
              <input type="number" className="form-control" value={productData.price} onChange={e => setProductData({
                ...productData,
                price: e.target.value
              })} required />
            </div>
            <div className="form-group">
              <label>Stock Qty</label>
              <input type="number" className="form-control" value={productData.countInStock} onChange={e => setProductData({
                ...productData,
                countInStock: Number(e.target.value)
              })} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={productData.category} onChange={e => setProductData({
                ...productData,
                category: e.target.value
              })} required>
                <option value="">Select Category</option>
                <option value="Handmade Crafts">Handmade Crafts</option>
                <option value="Stitched Clothes">Stitched Clothes</option>
                <option value="Baked Goods">Baked Goods</option>
                <option value="Jewelry">Jewelry</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
             <label>Product Image</label>
             <input type="text" className="form-control" placeholder="Enter image url or upload below" value={image} onChange={e => setImage(e.target.value)} />
             <input type="file" className="form-control" style={{
              marginTop: '0.5rem',
              padding: '0.5rem'
            }} onChange={uploadFileHandler} />
             {uploading && <small>Uploading...</small>}
          </div>

          <div className="form-group">
            <label>Description & Details</label>
            <textarea className="form-control" rows="4" value={productData.description} onChange={e => setProductData({
              ...productData,
              description: e.target.value
            })} required></textarea>
          </div>
          
          <h4 style={{marginTop: '2rem', marginBottom: '1rem', borderBottom: '1px solid #ccc', paddingBottom: '0.5rem'}}>SEO Metadata Settings</h4>
          <div className="form-group">
             <label>SEO Meta Description</label>
             <textarea className="form-control" rows="2" placeholder="Brief summary for search engines" value={productData.metaDescription} onChange={e => setProductData({ ...productData, metaDescription: e.target.value })}></textarea>
          </div>
          <div className="form-group">
             <label>SEO Tags / Keywords (comma separated)</label>
             <input type="text" className="form-control" placeholder="handmade, wood, table" value={productData.seoTags} onChange={e => setProductData({ ...productData, seoTags: e.target.value })} />
          </div>
          
          <button type="submit" className="btn btn-primary" style={{
            width: '100%',
            marginTop: '1rem'
          }}>Publish Product</button>
        </form>
          </> : <>
             <h3 className="auth-title" style={{
          fontSize: '1.5rem',
          textAlign: 'left'
        }}>Your Active Inventory</h3>
             {activeProducts.length === 0 ? <p>You have no active listings.</p> : <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
                 {activeProducts.map(product => <div key={product._id} style={{
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            border: '1px solid var(--color-border)',
            padding: '1rem',
            borderRadius: '8px'
          }}>
                     <img src={product.image.startsWith('/uploads') ? `${product.image}` : product.image} alt={product.name} style={{
              width: '80px',
              height: '80px',
              objectFit: 'cover',
              borderRadius: '4px'
            }} />
                     <div style={{
              flex: 1
            }}>
                       <h4 style={{
                margin: '0 0 0.5rem 0'
              }}>{product.name}</h4>
                       <p style={{
                margin: 0,
                color: 'var(--color-primary)',
                fontWeight: 'bold'
              }}>Rs. {product.price}</p>
                       <p style={{
                margin: '0.3rem 0 0',
                color: product.countInStock > 0 ? 'green' : 'red',
                fontSize: '0.85rem',
                fontWeight: 'bold'
              }}>
                         Stock: {product.countInStock || 0} unit(s)
                       </p>
                     </div>
                     <button className="btn btn-primary" onClick={() => editProductHandler(product)}>Edit</button>
                     <button className="btn btn-secondary" style={{
              backgroundColor: '#FFEAEA',
              color: '#D32F2F',
              border: '1px solid #D32F2F'
            }} onClick={() => deleteProductHandler(product._id)}>Delete</button>
                   </div>)}
               </div>}
          </>}
          
          {activeTab === 'profile' && <>
             <h3 className="auth-title" style={{ fontSize: '1.5rem', textAlign: 'left' }}>Seller Profile Configuration</h3>
             <form onSubmit={updateProfileHandler} style={{ marginTop: '2rem' }}>
                <div className="form-group">
                   <label>Business Name / Brand</label>
                   <input type="text" className="form-control" value={profileData.businessName} onChange={e => setProfileData({...profileData, businessName: e.target.value})} placeholder="e.g. Nisa Handicrafts" />
                </div>
                <div className="form-group">
                   <label>Skills (comma separated)</label>
                   <input type="text" className="form-control" value={profileData.skills} onChange={e => setProfileData({...profileData, skills: e.target.value})} placeholder="e.g. Baking, Stitching, Pottery" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Update Profile Details</button>
             </form>
          </>}
      </div>
    </div>;
};

export default SellerDashboard;
