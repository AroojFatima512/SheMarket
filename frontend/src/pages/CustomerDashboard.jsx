import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';


const CustomerDashboard = () => {
  const [userInfo, setUserInfo] = React.useState(JSON.parse(localStorage.getItem('userInfo')) || {});
  const wishlistItems = JSON.parse(localStorage.getItem('wishlist')) || [];
  const [orders, setOrders] = React.useState([]);
  const [reviewModalItem, setReviewModalItem] = React.useState(null);
  const [reviewForm, setReviewForm] = React.useState({
    rating: 5,
    comment: ''
  });
  const [isEditing, setIsEditing] = React.useState(false);
  const [editForm, setEditForm] = React.useState({
    name: userInfo.name || '',
    email: userInfo.email || '',
    phone: userInfo.phone || '',
    address: userInfo.address || '',
    country: userInfo.country || 'Pakistan',
    language: userInfo.language || '',
    gender: userInfo.gender || '',
    birthday: userInfo.birthday ? new Date(userInfo.birthday).toISOString().split('T')[0] : ''
  });
  const handleProfileSave = async () => {
    if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      return alert("Please enter a valid email address.");
    }
    if (editForm.phone) {
      const cleanPhone = editForm.phone.replace(/[\s\-]/g, '');
      if (!/^(?:\+92|0)3\d{9}$/.test(cleanPhone)) {
        return alert("Please enter a valid Pakistani phone number starting with +923 or 03 (e.g. +923001234567 or 03001234567).");
      }
    }
    if (editForm.birthday) {
      const bDate = new Date(editForm.birthday);
      const today = new Date();
      let age = today.getFullYear() - bDate.getFullYear();
      const m = today.getMonth() - bDate.getMonth();
      if (m < 0 || m === 0 && today.getDate() < bDate.getDate()) {
        age--;
      }
      if (age < 10) {
        return alert("You must be at least 10 years old to use or create a profile on this platform.");
      }
      if (age > 130) {
        return alert("Please enter a valid birth year. Age cannot exceed 130 years.");
      }
    }
    try {
      const res = await fetch('/api/users/profile/sync', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        },
        body: JSON.stringify({
          profileDetails: editForm
        })
      });
      if (res.ok) {
        const updated = {
          ...userInfo,
          ...editForm
        };
        localStorage.setItem('userInfo', JSON.stringify(updated));
        setUserInfo(updated);
        setIsEditing(false);
        alert("Profile successfully updated!");
      } else {
        const errorData = await res.json();
        alert("Failed to update profile details. " + (errorData.message || "Please check your inputs."));
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Failed to update profile.");
    }
  };
  const submitReviewDash = async e => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/products/${reviewModalItem}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        },
        body: JSON.stringify(reviewForm)
      });
      if (res.ok) {
        alert("Review explicitly successfully posted! Rating calculation updated globally.");
        setReviewModalItem(null);
        setReviewForm({
          rating: 5,
          comment: ''
        });
      } else {
        const data = await res.json();
        if (data.message === 'Product already reviewed') {
          // Provide safe fallback mapping modifying PUT request structurally:
          const updateRes = await fetch(`/api/products/${reviewModalItem}/reviews`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${userInfo.token}`
            },
            body: JSON.stringify(reviewForm)
          });
          if (updateRes.ok) {
            alert("Your previous review was securely successfully updated!");
            setReviewModalItem(null);
            setReviewForm({
              rating: 5,
              comment: ''
            });
          }
        } else {
          alert(data.message || "Failed to submit review.");
        }
      }
    } catch (err) {
      alert("Error posting review");
    }
  };
  React.useEffect(() => {
    if (userInfo?.token) {
      // Fetch initial orders
      fetch('/api/orders/myorders', {
        headers: {
          Authorization: `Bearer ${userInfo.token}`
        }
      })
      .then(res => res.json())
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));

      // Initialize WebSocket connection
      import('socket.io-client').then(({ io }) => {
        const socket = io('');
        
        // Join user's personal room
        socket.emit('joinRoom', userInfo._id);

        // Listen for real-time order status updates
        socket.on('orderStatusUpdated', (updatedOrder) => {
          setOrders(prevOrders => 
            prevOrders.map(order => order._id === updatedOrder._id ? updatedOrder : order)
          );
          alert(`Order #${updatedOrder._id.substring(0,8)} status changed to: ${updatedOrder.status.toUpperCase()}`);
        });

        // Cleanup on unmount
        return () => {
          socket.disconnect();
        };
      });
    }
  }, [userInfo?.token, userInfo?._id]);
  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    window.location.href = '/login';
  };
  return <div className="animate-fade-in hero" style={{
    backgroundColor: '#FFF5F5',
    textAlign: 'left',
    padding: '3rem'
  }}>
      <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
        <h2>My Account & Dashboard</h2>
        <button onClick={handleLogout} className="btn btn-secondary" style={{
        backgroundColor: '#FFEAEA',
        color: '#D32F2F',
        border: '1px solid #f5c6c6',
        fontWeight: 'bold'
      }}>Log Out</button>
      </div>
      <p style={{
      marginBottom: '2rem'
    }}>Manage your profile details, order history, and wishlist.</p>
      
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'minmax(300px, 1fr) 2fr',
      gap: '2rem'
    }}>
        
        {/* Expanded Profile Detail Sidebar */}
        <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid #eaeaea',
        alignSelf: 'start'
      }}>
          <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          borderBottom: '1px solid #eaeaea',
          paddingBottom: '0.5rem'
        }}>
            <h3 style={{
            color: 'var(--color-primary)',
            margin: 0
          }}>Profile Info</h3>
            {!isEditing ? <button onClick={() => setIsEditing(true)} className="btn btn-secondary" style={{
            padding: '0.4rem 1rem',
            fontSize: '0.9rem',
            fontWeight: 'bold'
          }}>Edit Profile</button> : <div style={{
            display: 'flex',
            gap: '0.5rem'
          }}>
                <button onClick={handleProfileSave} className="btn btn-primary" style={{
              padding: '0.4rem 1rem',
              fontSize: '0.9rem',
              fontWeight: 'bold'
            }}>Save</button>
                <button onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{
              padding: '0.4rem 1rem',
              fontSize: '0.9rem',
              backgroundColor: '#ccc',
              border: 'none',
              color: '#333'
            }}>Cancel</button>
              </div>}
          </div>
          
          {!isEditing ? <>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Name:</strong> <br />{userInfo.name || 'John Doe'}</div>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Email:</strong> <br />{userInfo.email || 'user@gmail.com'}</div>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Contact:</strong> <br />{userInfo.phone || '+92 300 1234567'}</div>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Gender:</strong> <br />{userInfo.gender || 'Not specified'}</div>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Birthday:</strong> <br />{userInfo.birthday ? new Date(userInfo.birthday).toLocaleDateString() : 'Not provided'}</div>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Language:</strong> <br />{userInfo.language || 'English'}</div>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Country:</strong> <br />{userInfo.country || 'Pakistan'}</div>
              <div style={{
            marginBottom: '1rem',
            fontSize: '0.95rem'
          }}><strong>Address:</strong> <br />{userInfo.address || 'Street, Area, City'}</div>
            </> : <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.8rem',
          fontSize: '0.9rem'
        }}>
              <div><strong style={{
              display: 'block'
            }}>Name:</strong><input type="text" className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.name} onChange={e => setEditForm({
              ...editForm,
              name: e.target.value
            })} /></div>
              <div><strong style={{
              display: 'block'
            }}>Email:</strong><input type="email" className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.email} onChange={e => setEditForm({
              ...editForm,
              email: e.target.value
            })} /></div>
              <div><strong style={{
              display: 'block'
            }}>Contact:</strong><input type="text" className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.phone} onChange={e => setEditForm({
              ...editForm,
              phone: e.target.value
            })} /></div>
              <div>
                <strong style={{
              display: 'block'
            }}>Gender:</strong>
                <select className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.gender} onChange={e => setEditForm({
              ...editForm,
              gender: e.target.value
            })}>
                   <option value="Female">Female</option>
                   <option value="Male">Male</option>
                   <option value="Other">Other</option>
                </select>
              </div>
              <div><strong style={{
              display: 'block'
            }}>Birthday:</strong><input type="date" className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.birthday} onChange={e => setEditForm({
              ...editForm,
              birthday: e.target.value
            })} /></div>
              <div>
                <strong style={{
              display: 'block'
            }}>Language:</strong>
                <select className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.language} onChange={e => setEditForm({
              ...editForm,
              language: e.target.value
            })}>
                   <option value="English">English</option>
                   <option value="Urdu">Urdu</option>
                </select>
              </div>
              <div><strong style={{
              display: 'block'
            }}>Country:</strong><input type="text" className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.country} onChange={e => setEditForm({
              ...editForm,
              country: e.target.value
            })} /></div>
              <div><strong style={{
              display: 'block'
            }}>Address:</strong><textarea className="form-control" style={{
              marginBottom: 0,
              padding: '0.4rem'
            }} value={editForm.address} onChange={e => setEditForm({
              ...editForm,
              address: e.target.value
            })}></textarea></div>
            </div>}
        </div>

        {/* Dashboard Panels */}
        <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
      }}>
          <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '12px',
          border: '1px solid #eaeaea'
        }}>
            <h3 style={{
            marginBottom: '1.5rem',
            borderBottom: '1px solid #eaeaea',
            paddingBottom: '0.5rem'
          }}>Your Order History</h3>
            {orders.length === 0 ? <p>You haven't placed any orders yet.</p> : <table style={{
            width: '100%',
            borderCollapse: 'collapse'
          }}>
                <thead>
                <tr style={{
                textAlign: 'left',
                borderBottom: '2px solid #ccc'
              }}>
                  <th style={{
                  padding: '0.5rem'
                }}>ID</th>
                  <th style={{
                  padding: '0.5rem'
                }}>Date</th>
                  <th style={{
                  padding: '0.5rem'
                }}>Total</th>
                  <th style={{
                  padding: '0.5rem'
                }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => <React.Fragment key={order._id}>
                    <tr style={{
                  borderBottom: '1px solid #eee',
                  backgroundColor: '#fafafa'
                }}>
                      <td style={{
                    padding: '0.8rem 0.5rem',
                    fontFamily: 'monospace'
                  }}>{order._id.substring(0, 8)}</td>
                      <td style={{
                    padding: '0.8rem 0.5rem'
                  }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{
                    padding: '0.8rem 0.5rem'
                  }}>Rs. {order.totalPrice}</td>
                      <td style={{
                    padding: '0.8rem 0.5rem',
                    color: order.status === 'delivered' ? 'green' : 'orange',
                    fontWeight: 'bold'
                  }}>{order.status}</td>
                    </tr>
                    {order.status === 'delivered' && order.orderItems && order.orderItems.map(item => <tr key={item.product}>
                          <td colSpan="4" style={{
                    padding: '0.6rem 1rem',
                    borderBottom: '1px solid #eee'
                  }}>
                             <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                                <span style={{
                        fontSize: '0.9rem',
                        color: '#555'
                      }}>↳ {item.name}</span>
                                <button onClick={() => setReviewModalItem(item.product)} style={{
                        padding: '0.3rem 0.8rem',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        border: '1px solid var(--color-primary)',
                        backgroundColor: reviewModalItem === item.product ? 'var(--color-primary)' : 'transparent',
                        color: reviewModalItem === item.product ? 'white' : 'var(--color-primary)'
                      }}>{reviewModalItem === item.product ? 'Writing...' : 'Write Review'}</button>
                             </div>
                             {reviewModalItem === item.product && <div className="animate-fade-in" style={{
                      marginTop: '0.8rem',
                      marginBottom: '0.5rem',
                      padding: '1rem',
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      border: '1px solid #ddd'
                    }}>
                                   <form onSubmit={submitReviewDash}>
                                     <div style={{
                          display: 'flex',
                          gap: '1rem'
                        }}>
                                       <div className="form-group" style={{
                            flex: 1
                          }}>
                                          <label style={{
                              fontSize: '0.85rem'
                            }}>Rating Map (1-5 Stars)</label>
                                          <select className="form-control" style={{
                              padding: '0.4rem'
                            }} value={reviewForm.rating} onChange={e => setReviewForm({
                              ...reviewForm,
                              rating: Number(e.target.value)
                            })}>
                                            <option value="5">Excellent (5)</option>
                                            <option value="4">Good (4)</option>
                                            <option value="3">Average (3)</option>
                                            <option value="2">Poor (2)</option>
                                            <option value="1">Terrible (1)</option>
                                          </select>
                                       </div>
                                     </div>
                                     <div className="form-group">
                                        <label style={{
                            fontSize: '0.85rem'
                          }}>Product Comment & Feedback</label>
                                        <textarea required className="form-control" rows="2" style={{
                            padding: '0.4rem',
                            border: '1px solid #ccc',
                            borderRadius: '4px'
                          }} value={reviewForm.comment} onChange={e => setReviewForm({
                            ...reviewForm,
                            comment: e.target.value
                          })} placeholder="Describe your experience directly with this specific item..."></textarea>
                                     </div>
                                     <div style={{
                          display: 'flex',
                          gap: '0.5rem'
                        }}>
                                       <button type="submit" className="btn btn-primary" style={{
                            padding: '0.5rem 1rem',
                            fontSize: '0.85rem'
                          }}>Push Official Review</button>
                                       <button type="button" onClick={() => setReviewModalItem(null)} className="btn btn-secondary" style={{
                            padding: '0.5rem 1rem',
                            fontSize: '0.85rem',
                            backgroundColor: '#eee',
                            color: '#333',
                            border: 'none'
                          }}>Cancel</button>
                                     </div>
                                   </form>
                                </div>}
                          </td>
                       </tr>)}
                  </React.Fragment>)}
              </tbody>
            </table>}
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '12px',
          border: '1px solid #eaeaea'
        }}>
          <h3 style={{
            marginBottom: '1.5rem',
            borderBottom: '1px solid #eaeaea',
            paddingBottom: '0.5rem'
          }}>My Wishlist</h3>
          {wishlistItems.length === 0 ? <p>Your wishlist is empty.</p> : <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '1rem'
          }}>
               {wishlistItems.map(item => <div key={item._id} style={{
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '0.5rem'
            }}>
                   <Link to={`/product/${item.slug || item._id}`} style={{
                textDecoration: 'none',
                color: 'inherit'
              }}>
                     <img src={item.image.startsWith('/uploads') ? `${item.image}` : item.image} alt={item.name} style={{
                  width: '100%',
                  height: '120px',
                  objectFit: 'cover',
                  borderRadius: '4px'
                }} />
                     <h5 style={{
                  margin: '0.5rem 0 0.2rem 0',
                  fontSize: '0.9rem'
                }}>{item.name}</h5>
                     <p style={{
                  color: 'var(--color-primary)',
                  fontWeight: 'bold',
                  margin: '0',
                  fontSize: '0.9rem'
                }}>Rs. {item.price}</p>
                   </Link>
                 </div>)}
            </div>}
        </div>
      </div>
    </div>
    </div>;
};

// Protected Route Wrapper

export default CustomerDashboard;
