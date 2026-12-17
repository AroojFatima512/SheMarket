import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Shop from './Shop';


const Cart = ({
  cartItems,
  removeFromCart,
  clearCart,
  updateCartQty
}) => {
  const [checkoutStep, setCheckoutStep] = React.useState(0);
  const [promoCode, setPromoCode] = React.useState('');
  const [discount, setDiscount] = React.useState(0);
  const [paymentMethod, setPaymentMethod] = React.useState('Cash on Delivery');
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const [shippingAddress, setShippingAddress] = React.useState({
    address: userInfo?.address || '',
    city: 'Lahore',
    postalCode: '',
    country: 'Pakistan'
  });
  const [paymentDetails, setPaymentDetails] = React.useState({
    cardName: userInfo?.name || '',
    cardNo: userInfo?.paymentCards || '',
    expiry: '',
    cvv: '',
    accountNo: userInfo?.phone || ''
  });
  const handleCardNoChange = e => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    setPaymentDetails({
      ...paymentDetails,
      cardNo: val.replace(/(.{4})/g, '$1 ').trim()
    });
  };
  const handleExpiryChange = e => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 3) val = val.substring(0, 2) + '/' + val.substring(2);
    setPaymentDetails({
      ...paymentDetails,
      expiry: val
    });
  };
  const handleCvvChange = e => setPaymentDetails({
    ...paymentDetails,
    cvv: e.target.value.replace(/\D/g, '').substring(0, 4)
  });
  const handleAccountNoChange = e => setPaymentDetails({
    ...paymentDetails,
    accountNo: e.target.value.replace(/\D/g, '').substring(0, 11)
  });
  const calculateShipping = (city, items) => {
    const lower = (city || '').toLowerCase();
    let distanceCost = 200;
    if (lower.includes('lahore')) distanceCost = 0;
    else if (lower.includes('karachi')) distanceCost = 100;

    let totalWeight = 0;
    items.forEach(item => {
      totalWeight += (item.weight || 1.0) * (item.qty || 1);
    });

    const baseCost = 100;
    const weightCost = totalWeight * 50;

    return baseCost + weightCost + distanceCost;
  };
  const shipping = calculateShipping(shippingAddress.city, cartItems);
  const calculateDeliveryDays = city => {
    const lower = (city || '').toLowerCase();
    if (lower.includes('lahore')) return 2;
    if (lower.includes('karachi')) return 4;
    return 5;
  };
  const getEstimatedDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + calculateDeliveryDays(shippingAddress.city));
    return d.toLocaleDateString('en-PK', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };
  const total = cartItems.reduce((acc, item) => acc + item.price * (item.qty || 1), 0);
  const finalTotal = total + shipping - discount;
  const applyPromoCode = () => {
    if (promoCode.toUpperCase() === 'NISA26') {
      setDiscount(500);
      alert('Promo code applied! Flat 500 Rs discount.');
    } else {
      alert('Invalid Promo Code');
    }
  };
  const handlePlaceOrder = async () => {
    if (!userInfo) {
      alert("Please log in to place an order.");
      window.location.href = '/login';
      return;
    }
    try {
      if (paymentMethod === 'Credit/Debit Card' && (!paymentDetails.cardName || paymentDetails.cardNo.length < 19 || paymentDetails.expiry.length < 5 || paymentDetails.cvv.length < 3)) {
        return alert("Please fill out your complete card details in valid format.");
      }
      if ((paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa') && paymentDetails.accountNo.length < 11) {
        return alert(`Please enter a valid 11-digit ${paymentMethod} account number.`);
      }
      const orderPayload = {
        orderItems: cartItems.map(i => ({
          name: i.name,
          qty: i.qty || 1,
          image: i.image,
          price: i.price,
          product: i._id
        })),
        shippingAddress: shippingAddress,
        paymentMethod: paymentMethod,
        itemsPrice: total,
        taxPrice: 0,
        shippingPrice: shipping,
        totalPrice: finalTotal
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        },
        body: JSON.stringify(orderPayload)
      });
      if (res.ok) {
        // Silently sync payment info securely for future auto-fill
        try {
          let updatedProfile = {};
          if (paymentMethod === 'Credit/Debit Card') updatedProfile.paymentCards = paymentDetails.cardNo;
          if (paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa') updatedProfile.phone = paymentDetails.accountNo;
          if (Object.keys(updatedProfile).length > 0) {
            await fetch('/api/users/profile/sync', {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${userInfo.token}`
              },
              body: JSON.stringify({
                profileDetails: updatedProfile
              })
            });
            const updatedUser = {
              ...userInfo,
              ...updatedProfile
            };
            localStorage.setItem('userInfo', JSON.stringify(updatedUser));
          }
        } catch (e) {
          console.error("Silent payment cache sync failed", e);
        }
        alert("Order successfully placed!");
        clearCart();
        window.location.href = '/dashboard/customer';
      } else {
        const errorData = await res.json();
        alert("Failed to place order. " + (errorData.message || "Please check your payment or address details."));
      }
    } catch (error) {
      console.error(error);
      alert("Network error. Failed to place order.");
    }
  };
  if (cartItems.length === 0) return <div className="animate-fade-in" style={{
    textAlign: 'center',
    padding: '4rem'
  }}><h2>Your Bag</h2><p>Your shopping bag is empty.</p></div>;
  return <div className="animate-fade-in" style={{
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem'
  }}>
      <div>
        {checkoutStep === 0 && <>
            <h2>Your Shopping Bag</h2>
            <div style={{
          marginTop: '2rem'
        }}>
              {cartItems.map((item, idx) => <div key={idx} style={{
            display: 'flex',
            gap: '1rem',
            borderBottom: '1px solid var(--color-border)',
            paddingBottom: '1rem',
            marginBottom: '1rem'
          }}>
                  <img src={item.image.startsWith('/uploads') ? `${item.image}` : item.image} alt={item.name} style={{
              width: '100px',
              height: '100px',
              objectFit: 'cover',
              borderRadius: '8px'
            }} />
                  <div style={{
              flex: 1
            }}>
                    <h3 style={{
                fontSize: '1.2rem',
                marginBottom: '0.2rem'
              }}>{item.name}</h3>
                    <p style={{
                color: 'var(--color-primary)',
                fontWeight: 'bold',
                margin: '0.2rem 0'
              }}>Rs. {item.price.toLocaleString()}</p>
                    <div style={{
                fontSize: '0.8rem',
                color: 'green',
                marginTop: '0.2rem'
              }}>✓ Est. Delivery: {getEstimatedDate()} to {shippingAddress.city || 'your address'}</div>
                    <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.8rem',
                marginTop: '0.5rem'
              }}>
                       <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                         <button onClick={() => updateCartQty(item._id, -1)} style={{
                    padding: '0.2rem 0.6rem',
                    background: '#f5f5f5',
                    border: 'none',
                    borderRight: '1px solid #ddd',
                    cursor: 'pointer'
                  }}>-</button>
                         <span style={{
                    padding: '0.2rem 0.8rem'
                  }}>{item.qty || 1}</span>
                         <button onClick={() => updateCartQty(item._id, 1)} style={{
                    padding: '0.2rem 0.6rem',
                    background: '#f5f5f5',
                    border: 'none',
                    borderLeft: '1px solid #ddd',
                    cursor: 'pointer'
                  }}>+</button>
                       </div>
                       <button onClick={() => removeFromCart(idx)} style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-error)',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '0.8rem'
                }}>Remove</button>
                    </div>
                  </div>
                </div>)}
            </div>
          </>}
        
        {checkoutStep === 1 && <div className="animate-fade-in" style={{
        padding: '1rem'
      }}>
            <h2>Shipping Address</h2>
            <p>Please confirm or update your delivery location. Address is populated from your profile defaults if available.</p>
            <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginTop: '1.5rem'
        }}>
               <div>
                 <label style={{
              display: 'block',
              marginBottom: '0.3rem',
              fontSize: '0.9rem',
              fontWeight: 'bold'
            }}>Street Address</label>
                 <input
                   type="text"
                   className="form-control"
                   value={shippingAddress.address}
                   onChange={e => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                   placeholder="Enter your street address..."
                 />
               </div>
               <div style={{
            display: 'flex',
            gap: '1rem'
          }}>
                 <div style={{
              flex: 1
            }}>
                   <label style={{
                display: 'block',
                marginBottom: '0.3rem',
                fontSize: '0.9rem',
                fontWeight: 'bold'
              }}>City</label>
                   <input type="text" className="form-control" value={shippingAddress.city} onChange={e => setShippingAddress({
                ...shippingAddress,
                city: e.target.value
              })} placeholder="e.g. Lahore" />
                 </div>
                 <div style={{
              flex: 1
            }}>
                   <label style={{
                display: 'block',
                marginBottom: '0.3rem',
                fontSize: '0.9rem',
                fontWeight: 'bold'
              }}>Postal Code</label>
                   <input type="text" className="form-control" value={shippingAddress.postalCode} onChange={e => setShippingAddress({
                ...shippingAddress,
                postalCode: e.target.value
              })} placeholder="e.g. 54000" />
                 </div>
                 <div style={{
              flex: 1
            }}>
                   <label style={{
                display: 'block',
                marginBottom: '0.3rem',
                fontSize: '0.9rem',
                fontWeight: 'bold'
              }}>Country</label>
                   <input type="text" className="form-control" value={shippingAddress.country} disabled style={{
                backgroundColor: '#eee'
              }} />
                 </div>
               </div>
            </div>
            <button className="btn btn-primary" onClick={() => {
          if (!shippingAddress.address.trim() || !shippingAddress.city.trim() || !shippingAddress.postalCode.trim()) {
            alert("Please provide valid Street Address, City, and Postal Code details to proceed.");
          } else {
            setCheckoutStep(2);
          }
        }} style={{
          marginTop: '1.5rem'
        }}>Confirm & Proceed to Payment</button>
            <button className="btn btn-secondary" onClick={() => setCheckoutStep(0)} style={{
          marginTop: '1.5rem',
          background: 'none',
          color: 'var(--color-text-dark)',
          marginLeft: '1rem'
        }}>Back to Cart</button>
          </div>}

        {checkoutStep === 2 && <div className="animate-fade-in" style={{
        padding: '1rem'
      }}>
            <h2>Ready for Payment</h2>
            <p>Select your payment protocol to finalize this order securely.</p>
            <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.8rem',
          margin: '1.5rem 0'
        }}>
              {['Cash on Delivery', 'Credit/Debit Card', 'Nisa App Wallet', 'JazzCash', 'Easypaisa'].map(method => <label key={method} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
            padding: '1rem',
            border: '1px solid #ddd',
            borderRadius: '8px',
            backgroundColor: paymentMethod === method ? '#fff8f8' : 'white'
          }}>
                  <input type="radio" name="paymentMethod" value={method} checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} />
                  {method}
                </label>)}
            </div>

            <div style={{
          marginBottom: '1rem',
          padding: '1.5rem',
          backgroundColor: '#f9f9f9',
          borderRadius: '8px',
          border: '1px solid #eaeaea'
        }}>
              {paymentMethod === 'Cash on Delivery' && <p style={{
            margin: 0,
            color: '#555'
          }}>Pay in cash handing exactly Rs. {finalTotal.toLocaleString()} to the rider.</p>}
              
              {paymentMethod === 'Nisa App Wallet' && <div style={{
            color: '#555'
          }}>
                  <p style={{
              margin: '0 0 0.5rem 0',
              fontWeight: 'bold',
              color: 'var(--color-primary)'
            }}>Current Virtual Balance: Rs. 5,000</p>
                  <p style={{
              margin: 0
            }}>Amount will be deducted natively from your integrated wallet.</p>
                </div>}
              
              {paymentMethod === 'Credit/Debit Card' && <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
                  <input type="text" placeholder="Cardholder Name" value={paymentDetails.cardName} onChange={e => setPaymentDetails({
              ...paymentDetails,
              cardName: e.target.value.toUpperCase()
            })} className="form-control" style={{
              marginBottom: 0
            }} />
                  <input type="text" placeholder="Card Number (XXXX XXXX XXXX XXXX)" value={paymentDetails.cardNo} onChange={handleCardNoChange} className="form-control" style={{
              marginBottom: 0
            }} />
                  <div style={{
              display: 'flex',
              gap: '0.5rem'
            }}>
                    <input type="text" placeholder="MM/YY" value={paymentDetails.expiry} onChange={handleExpiryChange} className="form-control" style={{
                marginBottom: 0
              }} />
                    <input type="text" placeholder="CVV" value={paymentDetails.cvv} onChange={handleCvvChange} className="form-control" style={{
                marginBottom: 0
              }} />
                  </div>
                </div>}

              {(paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa') && <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
                  <input type="text" placeholder={`Enter 11-Digit Account No (e.g. 03XXXXXXXXX)`} value={paymentDetails.accountNo} onChange={handleAccountNoChange} className="form-control" style={{
              marginBottom: 0
            }} />
                </div>}
            </div>
            
            <div style={{
          display: 'flex',
          gap: '1rem',
          marginTop: '2rem'
        }}>
              <button className="btn btn-primary" style={{
            flex: 1
          }} onClick={handlePlaceOrder}>Confirm & Place Order</button>
              <button className="btn btn-secondary" onClick={() => setCheckoutStep(1)} style={{
            background: 'none',
            color: 'var(--color-text-dark)',
            border: '1px solid #ccc'
          }}>Back to Address</button>
            </div>
          </div>}
      </div>
      
      {/* Right Side Summary Panel */}
      <div style={{
      backgroundColor: '#fafafa',
      padding: '2rem',
      borderRadius: '12px',
      border: '1px solid var(--color-border)',
      alignSelf: 'start',
      position: 'sticky',
      top: '20px'
    }}>
        <h3 style={{
        marginBottom: '1.5rem'
      }}>Order Summary</h3>
        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '0.5rem',
        fontSize: '0.95rem'
      }}>
          <span>Subtotal ({cartItems.length} items)</span>
          <span>Rs. {total.toLocaleString()}</span>
        </div>
        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '0.5rem',
        fontSize: '0.95rem'
      }}>
          <span>Shipping ({shippingAddress.city || 'Standard'})</span>
          <span style={{ color: checkoutStep < 2 ? '#888' : 'inherit' }}>{checkoutStep >= 2 ? `Rs. ${shipping}` : 'Calculated at Payment'}</span>
        </div>
        {discount > 0 && <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '0.5rem',
        color: 'green',
        fontWeight: 'bold',
        fontSize: '0.95rem'
      }}>
            <span>Discount Applied</span>
            <span>- Rs. {discount}</span>
          </div>}
        <div style={{
        width: '100%',
        borderBottom: '1px dashed #ccc',
        margin: '1rem 0'
      }}></div>

        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '1.5rem',
        fontSize: '1.2rem',
        fontWeight: 'bold'
      }}>
          <span>Total</span>
          <span>{checkoutStep >= 2 ? `Rs. ${finalTotal.toLocaleString()}` : `Rs. ${(total - discount).toLocaleString()} + Shipping`}</span>
        </div>

        {checkoutStep === 0 && <div>
            <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '1.5rem'
        }}>
              <input type="text" placeholder="Promo Code (e.g. NISA26)" value={promoCode} onChange={e => setPromoCode(e.target.value)} style={{
            flex: 1,
            padding: '0.5rem',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }} />
              <button className="btn btn-secondary" onClick={applyPromoCode}>Apply</button>
            </div>
            <button className="btn btn-primary" style={{
          width: '100%'
        }} onClick={() => setCheckoutStep(1)}>Checkout</button>
          </div>}

        {checkoutStep > 0 && <div style={{
        fontSize: '0.85rem',
        color: '#666',
        marginTop: '1rem',
        padding: '1rem',
        backgroundColor: '#f0f0f0',
        borderRadius: '6px'
      }}>
             <strong>Est. Delivery:</strong> {getEstimatedDate()}<br />
             <strong>Destination:</strong> {shippingAddress.city || 'Pakistan'}
           </div>}
      </div>
    </div>;
};

// Role-Based Dashboards

export default Cart;
