import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Cart from '../pages/Cart';
import { getImageUrl } from '../utils/apiConfig';


const DynamicProductGrid = ({
  limit,
  addToCart,
  category,
  minPrice,
  maxPrice,
  selectedSubcategories,
  sortOption,
  toggleWishlist,
  wishlistItems,
  searchQuery,
  sellerId
}) => {
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    fetch('/api/products').then(res => res.json()).then(data => {
      setProducts(data);
      setLoading(false);
    }).catch(err => setLoading(false));
  }, []);
  if (loading) return <p>Loading artisan products...</p>;
  let validProducts = products;
  if (category && category !== 'All') {
    validProducts = validProducts.filter(p => p.category === category);
  }

  // Subcategory text matching
  if (selectedSubcategories && selectedSubcategories.length > 0) {
    validProducts = validProducts.filter(p => {
      return selectedSubcategories.some(sub => p.name.toLowerCase().includes(sub.toLowerCase()) || p.description && p.description.toLowerCase().includes(sub.toLowerCase()));
    });
  }

  // Seller ID matching
  if (sellerId) {
    validProducts = validProducts.filter(p => {
      const pUserId = p.user?._id || p.user;
      return String(pUserId) === String(sellerId);
    });
  }

  // Search Query Matching
  if (searchQuery) {
    validProducts = validProducts.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }

  // Price Range
  if (minPrice !== undefined && minPrice !== '') {
    validProducts = validProducts.filter(p => p.price >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    validProducts = validProducts.filter(p => p.price <= Number(maxPrice));
  }

  // Sorting Support (Best Selling, Trending, Low/High Price)
  if (sortOption === 'trending' || sortOption === 'bestselling') {
    // Basic sorting stub utilizing rating/reviews for popularity representation
    validProducts = [...validProducts].sort((a, b) => {
      const scoreA = (a.rating || 0) * (a.numReviews || 1);
      const scoreB = (b.rating || 0) * (b.numReviews || 1);
      return scoreB - scoreA;
    });
  } else if (sortOption === 'price-low') {
    validProducts = [...validProducts].sort((a, b) => a.price - b.price);
  } else if (sortOption === 'price-high') {
    validProducts = [...validProducts].sort((a, b) => b.price - a.price);
  }
  if (validProducts.length === 0) return <div style={{
    padding: '3rem',
    textAlign: 'center',
    backgroundColor: '#fafafa',
    borderRadius: '8px',
    border: '1px dashed #ccc'
  }}><p>No products match your filters. Try adjusting them!</p></div>;
  const displayProducts = limit ? validProducts.slice(0, limit) : validProducts;
  return <div className="product-grid">
      {displayProducts.map(product => <div key={product._id} className="product-card" style={{
      position: 'relative'
    }}>
          <Link to={`/product/${product.slug || product._id}`} style={{
        textDecoration: 'none',
        color: 'inherit'
      }}>
            <img src={getImageUrl(product.image)} alt={product.name} className="product-image" loading="lazy" />
            <div className="product-info">
              <h3 className="product-title">{product.name}</h3>
              <p className="product-price">Rs. {product.price.toLocaleString()}</p>
              <p style={{
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
            marginTop: '0.2rem',
            marginBottom: '1rem'
          }}>{product.category}</p>
            </div>
          </Link>
          <div style={{
        padding: '0 1.5rem 1.5rem 1.5rem',
        display: 'flex',
        gap: '0.5rem'
      }}>
            <button className="btn btn-secondary" style={{
          flex: 1,
          fontSize: '0.9rem',
          opacity: product.countInStock <= 0 ? 0.6 : 1,
          cursor: product.countInStock <= 0 ? 'not-allowed' : 'pointer'
        }} disabled={product.countInStock <= 0} onClick={(e) => { e.preventDefault(); product.countInStock > 0 && addToCart(product); }}>{product.countInStock <= 0 ? 'Out of Stock' : 'Add to Cart'}</button>
            {toggleWishlist && <button onClick={(e) => { e.preventDefault(); toggleWishlist(product); }} style={{
          background: 'none',
          border: '1px solid var(--color-border)',
          borderRadius: '6px',
          cursor: 'pointer',
          padding: '0 0.5rem',
          fontSize: '1.2rem',
          color: wishlistItems?.some(i => i._id === product._id) ? 'var(--color-error)' : 'inherit'
        }} title="Toggle Wishlist">{wishlistItems?.some(i => i._id === product._id) ? '❤️' : '🤍'}</button>}
          </div>
        </div>)}
    </div>;
};

// Main Pages

export default DynamicProductGrid;
