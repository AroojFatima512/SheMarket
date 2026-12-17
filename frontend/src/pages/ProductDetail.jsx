import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Cart from './Cart';


import SEO from '../components/SEO';
import { getImageUrl } from '../utils/apiConfig';

const ProductDetail = ({
  addToCart,
  toggleWishlist = () => {},
  wishlistItems = []
}) => {
  const {
    slug
  } = useParams();
  const [product, setProduct] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [review, setReview] = React.useState({
    rating: 5,
    comment: ''
  });
  const [isEditing, setIsEditing] = React.useState(false);
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  React.useEffect(() => {
    fetch(`/api/products/${slug}`).then(res => res.json()).then(data => {
      setProduct(data);
      setLoading(false);
    }).catch(err => setLoading(false));
  }, [slug]);
  const editReviewHandler = r => {
    setReview({
      rating: r.rating,
      comment: r.comment
    });
    setIsEditing(true);
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth'
    }); // scroll to form
  };
  const deleteReviewHandler = async () => {
    if (!window.confirm('Are you sure you want to delete your review?')) return;
    try {
      const res = await fetch(`/api/products/${product._id}/reviews`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      if (res.ok) {
        const updated = await fetch(`/api/products/${slug}`).then(r => r.json());
        setProduct(updated);
        setReview({
          rating: 5,
          comment: ''
        });
        setIsEditing(false);
      } else {
        alert('Failed to delete review');
      }
    } catch (err) {
      alert('Error deleting review');
    }
  };
  const handleReviewSubmit = async e => {
    e.preventDefault();
    if (!userInfo) return alert('Please login to review.');
    try {
      const method = isEditing ? 'PUT' : 'POST';
      const res = await fetch(`/api/products/${product._id}/reviews`, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        },
        body: JSON.stringify(review)
      });
      if (res.ok) {
        alert(`Review ${isEditing ? 'updated' : 'submitted'}!`);
        const updated = await fetch(`/api/products/${slug}`).then(r => r.json());
        setProduct(updated);
        setReview({
          rating: 5,
          comment: ''
        });
        setIsEditing(false);
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to submit review');
      }
    } catch (err) {
      alert('Error submitting review');
    }
  };
  if (loading) return <div style={{
    padding: '4rem',
    textAlign: 'center'
  }}>Loading product details...</div>;
  if (!product || product.message) return <div style={{
    padding: '4rem',
    textAlign: 'center'
  }}>Product not found.</div>;
  const inWishlist = wishlistItems?.some(i => i._id === product._id) || false;
  return <div className="animate-fade-in" style={{
    display: 'grid',
    gridTemplateColumns: 'minmax(300px, 1fr) 1fr',
    gap: '3rem',
    alignItems: 'start'
  }}>
      <SEO title={product.name} description={product.description} keywords={product.category} />
      <div>
         <img src={getImageUrl(product.image)} alt={product.name} loading="lazy" style={{
        width: '100%',
        borderRadius: '12px',
        objectFit: 'cover',
        border: '1px solid #eee'
      }} />
      </div>
      <div>
         <h2 style={{
        fontSize: '2rem',
        marginBottom: '0.5rem'
      }}>{product.name}</h2>
         <p style={{
        color: 'var(--color-text-muted)',
        marginBottom: '1rem'
      }}>
           Category: {product.category} {product.brand && `| Brand: ${product.brand}`}
         </p>
         <h3 style={{
        fontSize: '1.8rem',
        color: 'var(--color-primary)',
        marginBottom: '1rem'
      }}>Rs. {product.price.toLocaleString()}</h3>
         <p style={{
        lineHeight: '1.6',
        marginBottom: '1rem',
        whiteSpace: 'pre-line'
      }}>{product.description}</p>
         <p style={{
        marginBottom: '2rem',
        color: product.countInStock > 0 ? 'green' : 'red',
        fontWeight: 'bold'
      }}>
           {product.countInStock > 0 ? `In Stock (${product.countInStock})` : 'Out of Stock'}
         </p>
         
         <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
           <button className="btn btn-primary" style={{
          flex: 1,
          opacity: product.countInStock <= 0 ? 0.6 : 1,
          cursor: product.countInStock <= 0 ? 'not-allowed' : 'pointer'
        }} disabled={product.countInStock <= 0} onClick={() => product.countInStock > 0 && addToCart(product)}>{product.countInStock <= 0 ? 'Currently Unavailable' : 'Add to Bag'}</button>
           <button className="btn btn-secondary" onClick={() => toggleWishlist(product)} style={{
          color: inWishlist ? 'var(--color-error)' : 'var(--color-text-dark)',
          fontWeight: 'bold'
        }}>
             {inWishlist ? '❤️ In Wishlist' : '🤍 Add to Wishlist'}
           </button>
         </div>

           <div style={{
        borderTop: '1px solid var(--color-border)',
        paddingTop: '2rem'
      }}>
             <h4 style={{
          marginBottom: '1rem'
        }}>Customer Reviews ({product.numReviews})</h4>
             <div style={{
          marginBottom: '1.5rem'
        }}>
                 {!product.reviews || product.reviews.length === 0 ? <p style={{
            color: '#888'
          }}>This product hasn't been reviewed yet.</p> : product.reviews.map((r, i) => <div key={i} style={{
            marginBottom: '1rem',
            backgroundColor: '#fafafa',
            padding: '1rem',
            borderRadius: '8px'
          }}>
                     <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
                       <strong>{r.name}</strong> 
                       <span style={{
                color: '#f5b041'
              }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                     </div>
                     <p style={{
              marginTop: '0.5rem',
              marginBottom: 0
            }}>{r.comment}</p>
                   </div>)}
             </div>
           </div>
        </div>
      </div>;
};

export default ProductDetail;
