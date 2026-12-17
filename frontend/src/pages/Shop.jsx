import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Cart from './Cart';
import DynamicProductGrid from '../components/DynamicProductGrid';
import SEO from '../components/SEO';


const subcategoryMap = {
  'Handmade Crafts': ['Pottery', 'Decor', 'Paintings', 'Wooden'],
  'Stitched Clothes': ['Kurti', 'Dresses', 'Embroidery', 'Scarves'],
  'Baked Goods': ['Cakes', 'Biscuits', 'Cookies', 'Bread', 'Pastries'],
  'Jewelry': ['Rings', 'Necklaces', 'Earrings', 'Bracelets']
};

const Shop = ({
  addToCart,
  toggleWishlist,
  wishlistItems
}) => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const urlSearchQuery = searchParams.get('search') || '';
  const sellerIdQuery = searchParams.get('sellerId') || '';

  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [minPrice, setMinPrice] = React.useState('');
  const [maxPrice, setMaxPrice] = React.useState('');
  const [selectedSubcategories, setSelectedSubcategories] = React.useState([]);
  const [sortOption, setSortOption] = React.useState('');
  const categories = ['All', 'Handmade Crafts', 'Stitched Clothes', 'Baked Goods', 'Jewelry'];
  const handleCategoryChange = cat => {
    setSelectedCategory(cat);
    setSelectedSubcategories([]);
  };
  const handleSubcategoryToggle = sub => {
    setSelectedSubcategories(prev => prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]);
  };
  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSelectedSubcategories([]);
    setSortOption('');
  };
  return <div className="animate-fade-in" style={{
    display: 'grid',
    gridTemplateColumns: '280px 1fr',
    gap: '2rem'
  }}>
      <SEO title="Shop Products" description="Browse all handcrafted products, clothing, baked goods, and jewelry." keywords="shop, marketplace, handmade, clothes, jewelry" />
      {/* Sidebar Navigation */}
      <div style={{
      backgroundColor: '#fafafa',
      padding: '1.5rem',
      borderRadius: '12px',
      alignSelf: 'start',
      border: '1px solid var(--color-border)'
    }}>
        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem'
      }}>
          <h3 style={{
          margin: 0,
          fontSize: '1.2rem',
          color: 'var(--color-primary)'
        }}>Filters</h3>
          <button onClick={clearFilters} style={{
          background: 'none',
          border: 'none',
          color: 'var(--color-text-muted)',
          fontSize: '0.8rem',
          cursor: 'pointer',
          textDecoration: 'underline'
        }}>Clear All</button>
        </div>

        <h4 style={{
        marginBottom: '0.8rem',
        fontSize: '1rem',
        color: 'var(--color-text-dark)'
      }}>Categories</h4>
        <ul style={{
        listStyle: 'none',
        padding: 0,
        margin: '0 0 1.5rem 0',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
      }}>
          {categories.map(cat => <li key={cat}>
              <button onClick={() => handleCategoryChange(cat)} style={{
            background: 'none',
            border: 'none',
            textAlign: 'left',
            width: '100%',
            cursor: 'pointer',
            padding: '0.5rem',
            borderRadius: '6px',
            fontSize: '0.95rem',
            transition: 'all 0.2s',
            backgroundColor: selectedCategory === cat ? 'var(--color-primary)' : 'transparent',
            color: selectedCategory === cat ? 'white' : 'var(--color-text-dark)',
            fontWeight: selectedCategory === cat ? 'bold' : 'normal'
          }}>
                {cat}
              </button>
            </li>)}
        </ul>

        {selectedCategory !== 'All' && subcategoryMap[selectedCategory] && <div style={{
        marginBottom: '1.5rem'
      }}>
            <h4 style={{
          marginBottom: '0.8rem',
          fontSize: '1rem',
          color: 'var(--color-text-dark)'
        }}>Product Types</h4>
            <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
              {subcategoryMap[selectedCategory].map(sub => <label key={sub} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}>
                  <input type="checkbox" checked={selectedSubcategories.includes(sub)} onChange={() => handleSubcategoryToggle(sub)} />
                  {sub}
                </label>)}
            </div>
          </div>}

        <div style={{
        marginBottom: '1.5rem'
      }}>
          <h4 style={{
          marginBottom: '0.8rem',
          fontSize: '1rem',
          color: 'var(--color-text-dark)'
        }}>Price Range (Rs.)</h4>
          <div style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center'
        }}>
            <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)} style={{
            width: '100%',
            padding: '0.4rem',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }} />
            <span>-</span>
            <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} style={{
            width: '100%',
            padding: '0.4rem',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }} />
          </div>
        </div>

        <div>
          <h4 style={{
          marginBottom: '0.8rem',
          fontSize: '1rem',
          color: 'var(--color-text-dark)'
        }}>Sort By</h4>
          <select value={sortOption} onChange={e => setSortOption(e.target.value)} style={{
          width: '100%',
          padding: '0.5rem',
          border: '1px solid #ccc',
          borderRadius: '4px',
          backgroundColor: 'white'
        }}>
            <option value="">Newest / Default</option>
            <option value="trending">Trending Products</option>
            <option value="bestselling">Best Selling</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

      </div>

      {/* Main Grid Area */}
      <div>
        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
          <h2 style={{
          margin: 0
        }}>{sellerIdQuery ? `Shop - Artisan Collection` : (selectedCategory === 'All' ? 'Shop All Artisanal Goods' : selectedCategory)}</h2>
        </div>
        <DynamicProductGrid 
          addToCart={addToCart} 
          category={selectedCategory} 
          minPrice={minPrice} 
          maxPrice={maxPrice} 
          selectedSubcategories={selectedSubcategories} 
          sortOption={sortOption} 
          searchQuery={urlSearchQuery}
          sellerId={sellerIdQuery}
          toggleWishlist={toggleWishlist}
          wishlistItems={wishlistItems}
        />
      </div>
    </div>;
};

export default Shop;
