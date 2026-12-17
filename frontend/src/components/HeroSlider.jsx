import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Shop from '../pages/Shop';


const HeroSlider = () => {
  const slides = [{
    id: 1,
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=2070&auto=format&fit=crop",
    title: "Discover Handcrafted Elegance",
    subtitle: "A curated marketplace celebrating the creativity of women entrepreneurs."
  }, {
    id: 2,
    image: "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=2015&auto=format&fit=crop",
    title: "Authentic Cultural Attire",
    subtitle: "Explore beautiful stitched clothes and dresses made with love."
  }, {
    id: 3,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop",
    title: "Exquisite Handcrafted Jewelry",
    subtitle: "Adorn yourself with unique, artisan-made rings, necklaces, and more."
  }];
  const [current, setCurrent] = React.useState(0);
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => prev === slides.length - 1 ? 0 : prev + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);
  return <div className="hero-slider">
      {slides.map((slide, index) => <div key={slide.id} className={`slide ${index === current ? 'active' : ''}`} style={{
      backgroundImage: `url(${slide.image})`
    }}>
          <div className="slider-overlay">
            <div className={`slider-content ${index === current ? 'animate-fade-in' : ''}`}>
              <h1>{slide.title}</h1>
              <p>{slide.subtitle}</p>
              <Link to="/shop" className="btn btn-primary" style={{
            marginTop: '1.5rem'
          }}>Shop Collection</Link>
            </div>
          </div>
        </div>)}
      <div className="slider-dots">
        {slides.map((_, index) => <button key={index} className={`dot ${index === current ? 'active' : ''}`} onClick={() => setCurrent(index)} aria-label={`Go to slide ${index + 1}`} />)}
      </div>
    </div>;
};

export default HeroSlider;
