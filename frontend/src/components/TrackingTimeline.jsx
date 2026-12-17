import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';


// Chatbot Floating Widget
// New Sub-component for Visual Tracking Timeline
const TrackingTimeline = ({
  order
}) => {
  if (!order) return null;
  return <div className="animate-fade-in" style={{
    marginTop: '1rem',
    padding: '1.2rem',
    backgroundColor: 'white',
    borderRadius: '12px',
    border: '1px solid #eee',
    boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
  }}>
      <p style={{
      fontWeight: 'bold',
      fontSize: '0.9rem',
      marginBottom: '1.2rem',
      color: 'var(--color-primary)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    }}>
        <span>📦</span> Order Tracker (#{order.id.toString().substring(0, 8)})
      </p>
      <div style={{
      position: 'relative',
      paddingLeft: '1.5rem'
    }}>
        <div style={{
        position: 'absolute',
        left: '5px',
        top: '5px',
        bottom: '5px',
        width: '2px',
        backgroundColor: '#f0f0f0'
      }} />
        {order.steps.map((step, idx) => <div key={idx} style={{
        position: 'relative',
        marginBottom: '1rem'
      }}>
            <div style={{
          position: 'absolute',
          left: '-21px',
          top: '4px',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          backgroundColor: idx <= order.currentStep ? 'var(--color-primary)' : '#ddd',
          border: '3px solid white',
          boxShadow: '0 0 0 1px #eee'
        }} />
            <div style={{
          opacity: idx <= order.currentStep ? 1 : 0.5
        }}>
              <span style={{
            fontSize: '0.85rem',
            textTransform: 'capitalize',
            display: 'block',
            color: idx <= order.currentStep ? 'var(--color-text-dark)' : '#999',
            fontWeight: idx === order.currentStep ? 'bold' : 'normal'
          }}>
                {step} {idx === order.currentStep && ' (Current)'}
              </span>
              {idx <= order.currentStep && <span style={{
            fontSize: '0.7rem',
            color: '#888'
          }}>Status Updated</span>}
            </div>
          </div>)}
      </div>
    </div>;
};

export default TrackingTimeline;
