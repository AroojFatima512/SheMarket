import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Shop from './Shop';
import Cart from './Cart';
import { getImageUrl } from '../utils/apiConfig';


// Main Pages
const SellersPage = ({
  addToCart
}) => {
  const [sellers, setSellers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    fetch('/api/users/sellers').then(res => res.json()).then(data => {
      setSellers(data);
      setLoading(false);
    }).catch(err => setLoading(false));
  }, []);
  if (loading) return <div className="animate-fade-in" style={{
    padding: '4rem',
    textAlign: 'center'
  }}>Loading Artisans...</div>;
  return <div className="animate-fade-in">
      <div className="hero" style={{
      backgroundColor: '#FADBD8'
    }}>
        <h2>Meet Our Artisans</h2>
        <p>Discover the talented women shaping our marketplace and their beautiful designs.</p>
      </div>

      <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '3rem',
      marginTop: '3rem'
    }}>
        {sellers.length === 0 ? <p style={{
        textAlign: 'center'
      }}>No sellers have registered yet.</p> : sellers.map(seller => <div key={seller._id} style={{
        display: 'grid',
        gridTemplateColumns: '1fr 3fr',
        gap: '2rem',
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
      }}>
            <div style={{
          textAlign: 'center',
          borderRight: '1px solid var(--color-border)',
          paddingRight: '2rem'
        }}>
              <div style={{
            width: '100px',
            height: '100px',
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            fontWeight: 'bold',
            margin: '0 auto 1rem auto'
          }}>
                {seller.name.charAt(0).toUpperCase()}
              </div>
              <h3 style={{
            fontSize: '1.4rem'
          }}>{seller.name}</h3>
              <p style={{
            color: 'var(--color-text-muted)',
            fontSize: '0.9rem'
          }}>Verified Seller ✓</p>
              <Link to={`/shop?sellerId=${seller._id}`} className="btn btn-secondary" style={{
              marginTop: '1rem',
              width: '100%',
              display: 'inline-block',
              textAlign: 'center',
              textDecoration: 'none',
              boxSizing: 'border-box'
            }}>View Full Shop</Link>
            </div>
            
            <div>
              <h4 style={{
            marginBottom: '1rem',
            color: 'var(--color-text-dark)'
          }}>Featured Products</h4>
              {seller.products.length === 0 ? <p style={{
            color: 'var(--color-text-muted)',
            fontStyle: 'italic'
          }}>This artisan hasn't listed any products yet.</p> : <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1rem'
          }}>
                  {seller.products.map(product => <div key={product._id} className="product-card" style={{
              padding: '0.5rem'
            }}>
                       <Link to={`/product/${product.slug || product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                         <img src={getImageUrl(product.image)} alt={product.name} style={{
                  width: '100%',
                  height: '150px',
                  objectFit: 'cover',
                  borderRadius: '6px'
                }} />
                         <div style={{
                  padding: '0.5rem 0'
                }}>
                           <h5 style={{
                    fontSize: '1rem',
                    margin: '0.2rem 0'
                  }}>{product.name}</h5>
                           <p style={{
                    color: 'var(--color-primary)',
                    fontWeight: 'bold',
                    marginBottom: '0.5rem'
                  }}>Rs. {product.price.toLocaleString()}</p>
                         </div>
                       </Link>
                       <button className="btn btn-secondary" style={{
                  width: '100%',
                  padding: '0.4rem',
                  fontSize: '0.8rem'
                }} onClick={() => addToCart(product)}>Add</button>
                     </div>)}
                </div>}
            </div>
          </div>)}
      </div>
    </div>;
};

export default SellersPage;
