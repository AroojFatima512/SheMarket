import React from 'react';
import { Sparkles, RefreshCw, CheckCircle, AlertTriangle, TrendingUp, Gauge, Search } from 'lucide-react';

const AIOptimizationSuggestions = ({ products = [], isSeller = false, onOptimized = () => {} }) => {
  const [loading, setLoading] = React.useState(false);
  const [audited, setAudited] = React.useState(false);
  const [scores, setScores] = React.useState({
    performance: 55,
    seo: 65,
    accessibility: 72
  });
  
  const [suggestions, setSuggestions] = React.useState([]);

  const runAudit = () => {
    setLoading(true);
    setSuggestions([]);
    
    setTimeout(() => {
      // Analyze current products for issues
      const pendingSuggestions = [];
      let seoScoreBonus = 30;
      let perfScoreBonus = 35;
      
      // 1. SEO Audit
      const shortDescProducts = products.filter(p => !p.description || p.description.length < 50);
      const missingTagsProducts = products.filter(p => !p.seoTags || p.seoTags.length === 0);
      
      if (shortDescProducts.length > 0 || missingTagsProducts.length > 0) {
        seoScoreBonus = 0; // Drop SEO score because of poor metadata
        pendingSuggestions.push({
          agent: 'SEO AI Agent',
          status: 'warning',
          icon: <Search size={20} style={{ color: '#E89A9A' }} />,
          title: 'Unoptimized Product Metadata',
          message: `Detected ${shortDescProducts.length} product(s) with short descriptions or ${missingTagsProducts.length} missing SEO keywords.`,
          action: 'Add details and keywords in the edit form below to boost search engine visibility.'
        });
      } else {
        pendingSuggestions.push({
          agent: 'SEO AI Agent',
          status: 'success',
          icon: <CheckCircle size={20} style={{ color: '#4caf50' }} />,
          title: 'SEO Metadata Optimized',
          message: 'All products have detailed descriptions and keyword tags configured properly.',
          action: 'Good job! Search engines will rank your items effectively.'
        });
      }

      // 2. Performance Audit (Check if images are WebP and have lazy loading)
      // Since we just added lazy-loading to frontend images, let's check image optimization
      const uncompressedImages = products.filter(p => p.image && !p.image.endsWith('.webp'));
      if (uncompressedImages.length > 0) {
        perfScoreBonus = 10; // Moderate Performance Score
        pendingSuggestions.push({
          agent: 'Performance AI Agent',
          status: 'warning',
          icon: <Gauge size={20} style={{ color: '#E89A9A' }} />,
          title: 'Large Images Detected',
          message: `Detected ${uncompressedImages.length} image(s) using non-WebP formats which increases page load times.`,
          action: 'Compress product pictures and convert them to WebP format to reduce FCP and LCP metrics.'
        });
      } else {
        pendingSuggestions.push({
          agent: 'Performance AI Agent',
          status: 'success',
          icon: <CheckCircle size={20} style={{ color: '#4caf50' }} />,
          title: 'Images Optimized',
          message: 'Product images are compressed and utilizing lazy-loading attributes properly.',
          action: 'Page responsiveness is at peak capacity.'
        });
      }

      // 3. Analytics AI Agent (Views vs Sales Simulation)
      pendingSuggestions.push({
        agent: 'Analytics AI Agent',
        status: 'info',
        icon: <TrendingUp size={20} style={{ color: '#5dade2' }} />,
        title: 'Conversion Rate Insights',
        message: 'High traffic detected across artisanal products, but transaction conversions remain at 1.8%.',
        action: 'Improve conversion rate by refining pricing tiers, adding clear call-to-action buttons, or updating tags.'
      });

      // 4. Organic Traffic AI Agent
      pendingSuggestions.push({
        agent: 'Organic Traffic AI Agent',
        status: 'info',
        icon: <Sparkles size={20} style={{ color: '#af7ac5' }} />,
        title: 'Customer Trust Signals',
        message: 'Organic hits are high, but bounce rates on newly listed custom bakery items indicate low checkout trust.',
        action: 'Improve trust metrics: Request buyer reviews, add detailed ingredient lists, and offer limited-time discounts.'
      });

      setScores({
        performance: 55 + perfScoreBonus,
        seo: 65 + seoScoreBonus,
        accessibility: 92
      });

      setSuggestions(pendingSuggestions);
      setLoading(false);
      setAudited(true);
    }, 1200);
  };

  React.useEffect(() => {
    // Run initial audit on load
    runAudit();
  }, [products.length]);

  const getScoreColor = (score) => {
    if (score >= 90) return '#4caf50'; // Green
    if (score >= 50) return '#ff9800'; // Orange
    return '#f44336'; // Red
  };

  return (
    <div style={{
      backgroundColor: '#ffffff',
      padding: '2rem',
      borderRadius: '16px',
      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)',
      border: '1px solid #f0f0f0',
      marginBottom: '2.5rem'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '2px solid #FFF5F5',
        paddingBottom: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles style={{ color: 'var(--color-primary)' }} />
          <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>AI Performance & SEO Audit Panel</h3>
        </div>
        <button 
          className="btn btn-secondary" 
          onClick={runAudit} 
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            fontSize: '0.85rem'
          }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Analyzing...' : 'Run Audit'}
        </button>
      </div>

      {/* PageSpeed Audit Gauges */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {Object.entries(scores).map(([key, val]) => (
          <div key={key} style={{
            backgroundColor: '#FFF5F5',
            padding: '1.5rem',
            borderRadius: '12px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            border: '1px solid #FFF1F1'
          }}>
            {/* Circular representation */}
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              border: `6px solid ${getScoreColor(val)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              fontWeight: 'bold',
              color: 'var(--color-text-dark)',
              backgroundColor: '#fff',
              marginBottom: '0.8rem',
              boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
            }}>
              {val}%
            </div>
            <h4 style={{ textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '1px', margin: 0, color: 'var(--color-text-dark)' }}>
              {key}
            </h4>
            <span style={{ 
              fontSize: '0.75rem', 
              color: val >= 90 ? 'green' : val >= 50 ? '#d35400' : 'red', 
              fontWeight: 'bold',
              marginTop: '0.3rem'
            }}>
              {val >= 90 ? 'Excellent' : val >= 50 ? 'Needs Improvement' : 'Poor'}
            </span>
          </div>
        ))}
      </div>

      {/* AI Agents Suggestions Checklist */}
      <div>
        <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>
          Real-time Suggestions by Optimization Agents
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {suggestions.map((s, idx) => (
            <div key={idx} style={{
              display: 'flex',
              gap: '1rem',
              padding: '1.2rem',
              backgroundColor: s.status === 'warning' ? '#FEF9E7' : s.status === 'success' ? '#EBF5FB' : '#FDF2E9',
              borderRadius: '10px',
              borderLeft: `5px solid ${s.status === 'warning' ? '#f39c12' : s.status === 'success' ? '#2ecc71' : '#3498db'}`,
              transition: 'transform 0.2s',
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {s.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                  <strong style={{ fontSize: '1rem', color: 'var(--color-text-dark)' }}>{s.title}</strong>
                  <span style={{
                    fontSize: '0.75rem',
                    padding: '0.2rem 0.5rem',
                    backgroundColor: 'rgba(255,255,255,0.7)',
                    borderRadius: '20px',
                    fontWeight: 'bold',
                    color: 'var(--color-text-muted)'
                  }}>{s.agent}</span>
                </div>
                <p style={{ margin: '0.2rem 0 0.5rem 0', fontSize: '0.9rem', color: '#555' }}>
                  {s.message}
                </p>
                <div style={{
                  fontSize: '0.85rem',
                  fontStyle: 'italic',
                  color: 'var(--color-text-muted)',
                  borderTop: '1px dashed rgba(0,0,0,0.06)',
                  paddingTop: '0.4rem',
                  marginTop: '0.4rem'
                }}>
                  💡 <strong>Action Recommendation:</strong> {s.action}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Simulation Helper */}
      <div style={{
        marginTop: '1.5rem',
        padding: '1rem',
        backgroundColor: '#FFF5F5',
        borderRadius: '8px',
        fontSize: '0.85rem',
        color: 'var(--color-text-muted)',
        textAlign: 'center',
        border: '1px dashed var(--color-primary)'
      }}>
        💡 <strong>SEO Audit Tip:</strong> Keep product descriptions above 50 characters and define SEO tag keywords. The AI Agents will dynamically upgrade the PageSpeed Insights metrics on audit runs.
      </div>
    </div>
  );
};

export default AIOptimizationSuggestions;
