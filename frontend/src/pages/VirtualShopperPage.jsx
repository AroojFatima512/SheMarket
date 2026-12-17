import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, MapPin } from 'lucide-react';
import Shop from './Shop';
import Cart from './Cart';
import TrackingTimeline from '../components/TrackingTimeline';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';


const VirtualShopperPage = ({
  addToCart,
  removeFromCartByName
}) => {
  const [messages, setMessages] = React.useState([{
    text: "Hi! I'm Nisa, your AI Virtual Shopper. How can I help?",
    sender: 'bot'
  }]);
  const [input, setInput] = React.useState('');
  const [selectedModel, setSelectedModel] = React.useState('Gemini AI');
  const messagesEndRef = React.useRef(null);
  const [modelStats, setModelStats] = React.useState({
    'Standard Nisa Model': {
      speed: 90,
      logic: 60,
      creativity: 40
    },
    'Gemini AI': {
      speed: 85,
      logic: 95,
      creativity: 90
    },
    'GPT-4o': {
      speed: 70,
      logic: 98,
      creativity: 100
    },
    'Llama-3': {
      speed: 95,
      logic: 85,
      creativity: 80
    }
  });
  React.useEffect(() => {
    setMessages([{
      text: `Hi! I'm Nisa, your Virtual Shopper powered by ${selectedModel}. How can I help?`,
      sender: 'bot'
    }]);
  }, [selectedModel]);
  const commonQuestions = ["Delivery Questions", "Return Policy", "Track my order", "Products under 2000", "High Rated Products", "Nisa FAQs"];
  React.useEffect(() => {
    if (messagesEndRef.current) messagesEndRef.current.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages]);
  const triggerSend = async textPayload => {
    if (!textPayload.trim()) return;
    const userMsg = {
      text: textPayload,
      sender: 'user'
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};
      const headers = {
        'Content-Type': 'application/json'
      };
      if (userInfo.token) headers['Authorization'] = `Bearer ${userInfo.token}`;
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: userMsg.text,
          messages: messages, // Send history
          model: selectedModel
        })
      });
      const data = await res.json();
      const botMsg = {
        text: data.reply,
        sender: 'bot',
        products: data.suggestedProducts,
        orderTimeline: data.action?.type === 'SHOW_ORDER_TIMELINE' ? data.action.order : null
      };
      setMessages(prev => [...prev, botMsg]);
      if (data.action && data.action.type === 'ADD_TO_CART' && typeof addToCart === 'function') {
        addToCart(data.action.product);
      } else if (data.action && data.action.type === 'REMOVE_FROM_CART' && typeof removeFromCartByName === 'function') {
        removeFromCartByName(data.action.productName);
      }
      if (data.telemetry) {
        setModelStats(prev => {
          const nextStats = {
            ...prev
          };
          Object.keys(data.telemetry).forEach(key => {
            const ms = data.telemetry[key].speed;
            if (ms > 0 && nextStats[key]) {
              // Inverse scale: 0ms = 100%, 3000ms = 0%
              const speedScore = Math.max(5, 100 - Math.floor(ms / 30));
              nextStats[key] = {
                ...nextStats[key],
                speed: speedScore
              };
            }
          });
          return nextStats;
        });
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        text: "Connection error.",
        sender: 'bot'
      }]);
    }
  };
  const currentStats = modelStats[selectedModel];
  return <div className="virtual-shopper-container animate-fade-in" style={{
    display: 'grid',
    gridTemplateColumns: 'minmax(250px, 300px) 1fr',
    gap: '2rem',
    padding: '2rem',
    minHeight: 'calc(100vh - 160px)'
  }}>
      
      {/* Left Panel - Analytics */}
      <div className="analytics-panel" style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '12px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      alignSelf: 'start'
    }}>
        <div>
          <h3 style={{
          margin: 0,
          color: 'var(--color-primary)'
        }}>AI Processing Core</h3>
          <p style={{
          fontSize: '0.9rem',
          color: 'var(--color-text-muted)',
          margin: '0.5rem 0'
        }}>Select an autonomous model to power your shopping experience.</p>
        </div>
        
        <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
      }}>
          {Object.keys(modelStats).map(m => <button key={m} type="button" onClick={() => setSelectedModel(m)} style={{
          padding: '1rem',
          textAlign: 'left',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 'bold',
          backgroundColor: selectedModel === m ? 'var(--color-primary)' : '#f9f9f9',
          color: selectedModel === m ? 'white' : 'var(--color-text-dark)',
          border: selectedModel === m ? 'none' : '1px solid var(--color-border)',
          transition: 'all 0.2s'
        }}>
                {m}
             </button>)}
        </div>

        <div style={{
        marginTop: '1rem',
        padding: '1rem',
        border: '1px solid var(--color-border)',
        borderRadius: '8px',
        backgroundColor: '#fafafa'
      }}>
           <h4 style={{
          margin: '0 0 1rem 0',
          fontSize: '0.95rem'
        }}>Model Telemetry</h4>
           
           <div className="stat-row" style={{
          marginBottom: '0.8rem'
        }}>
             <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            marginBottom: '0.3rem'
          }}><span>Logic Array</span><span>{currentStats.logic}%</span></div>
             <div style={{
            height: '6px',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
            overflow: 'hidden'
          }}><div style={{
              height: '100%',
              width: `${currentStats.logic}%`,
              backgroundColor: '#3498db',
              transition: 'width 0.4s ease'
            }}></div></div>
           </div>
           <div className="stat-row" style={{
          marginBottom: '0.8rem'
        }}>
             <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            marginBottom: '0.3rem'
          }}><span>Creative Parsing</span><span>{currentStats.creativity}%</span></div>
             <div style={{
            height: '6px',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
            overflow: 'hidden'
          }}><div style={{
              height: '100%',
              width: `${currentStats.creativity}%`,
              backgroundColor: '#9b59b6',
              transition: 'width 0.4s ease'
            }}></div></div>
           </div>
           <div className="stat-row">
             <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            marginBottom: '0.3rem'
          }}><span>Response Velocity</span><span>{currentStats.speed}%</span></div>
             <div style={{
            height: '6px',
            backgroundColor: '#e2e8f0',
            borderRadius: '4px',
            overflow: 'hidden'
          }}><div style={{
              height: '100%',
              width: `${currentStats.speed}%`,
              backgroundColor: '#2ecc71',
              transition: 'width 0.4s ease'
            }}></div></div>
           </div>
        </div>
      </div>

      {/* Right Panel - Chat Console */}
      <div className="chat-console" style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      border: '1px solid var(--color-border)'
    }}>
        <div style={{
        backgroundColor: 'var(--color-primary)',
        padding: '1.2rem 2rem',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
          <div>
            <h2 style={{
            margin: 0,
            fontSize: '1.4rem'
          }}>Virtual Shopper Terminal</h2>
            <p style={{
            margin: '0.2rem 0 0 0',
            fontSize: '0.85rem',
            opacity: 0.9
          }}>Powered by {selectedModel}</p>
          </div>
          <div style={{
          fontSize: '2rem'
        }}>✨</div>
        </div>
        
        <div style={{
        flex: 1,
        padding: '2rem',
        overflowY: 'auto',
        backgroundColor: '#fafafa',
        maxHeight: '500px'
      }}>
           {messages.map((msg, idx) => <div key={idx} className="animate-fade-in" style={{
          marginBottom: '1.5rem',
          textAlign: msg.sender === 'user' ? 'right' : 'left'
        }}>
                <div style={{
            display: 'inline-block',
            padding: '1rem 1.2rem',
            borderRadius: '12px',
            backgroundColor: msg.sender === 'user' ? 'var(--color-primary)' : 'white',
            color: msg.sender === 'user' ? 'white' : 'var(--color-text-dark)',
            border: msg.sender === 'bot' ? '1px solid #eee' : 'none',
            boxShadow: msg.sender === 'bot' ? '0 2px 5px rgba(0,0,0,0.02)' : 'none',
            maxWidth: '85%',
            textAlign: 'left',
            fontSize: '1rem',
            lineHeight: '1.6'
          }}>
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({node, ...props}) => <p style={{margin: '0.5rem 0', lineHeight: '1.5'}} {...props} />,
                      ul: ({node, ...props}) => <ul style={{marginLeft: '1.5rem', marginBottom: '0.5rem', listStyleType: 'disc'}} {...props} />,
                      ol: ({node, ...props}) => <ol style={{marginLeft: '1.5rem', marginBottom: '0.5rem', listStyleType: 'decimal'}} {...props} />,
                      li: ({node, ...props}) => <li style={{marginBottom: '0.3rem'}} {...props} />,
                      code: ({node, inline, className, children, ...props}) => {
                        return !inline ? (
                          <pre style={{ backgroundColor: '#1e1e1e', color: '#d4d4d4', padding: '1rem', borderRadius: '8px', overflowX: 'auto', margin: '0.8rem 0', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                            <code {...props}>{children}</code>
                          </pre>
                        ) : (
                          <code style={{ backgroundColor: 'rgba(0,0,0,0.06)', color: '#d63384', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.9rem', fontFamily: 'monospace' }} {...props}>{children}</code>
                        )
                      },
                      h3: ({node, ...props}) => <h3 style={{marginTop: '1rem', marginBottom: '0.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.3rem'}} {...props} />
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
                </div>
                
                {msg.orderTimeline && <TrackingTimeline order={msg.orderTimeline} />}

                {msg.products && msg.products.length > 0 && <div style={{
            marginTop: '1rem',
            textAlign: 'left'
          }}>
                    {msg.products.length === 1 ? <div className="animate-fade-in" style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              border: '1px solid #eee',
              boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
              display: 'inline-block',
              minWidth: '300px'
            }}>
                        <img src={msg.products[0].image.startsWith('/uploads') ? `${msg.products[0].image}` : msg.products[0].image} alt={msg.products[0].name} style={{
                width: '100%',
                height: '220px',
                objectFit: 'cover',
                borderRadius: '8px',
                marginBottom: '1rem'
              }} />
                        <h4 style={{
                margin: '0 0 0.5rem 0',
                fontSize: '1.2rem'
              }}>{msg.products[0].name}</h4>
                        <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.2rem'
              }}>
                          <span style={{
                  color: 'var(--color-primary)',
                  fontWeight: 'bold',
                  fontSize: '1.3rem'
                }}>Rs. {msg.products[0].price.toLocaleString()}</span>
                        </div>
                        <div style={{
                display: 'flex',
                gap: '1rem'
              }}>
                          <button onClick={() => addToCart(msg.products[0])} className="btn btn-primary" style={{
                  flex: 1,
                  padding: '0.8rem'
                }}>Add to Bag</button>
                        </div>
                      </div> : <div style={{
              display: 'flex',
              gap: '1rem',
              overflowX: 'auto',
              padding: '0.5rem 0',
              maxWidth: '85%'
            }}>
                        {msg.products.map(p => <div key={p._id} style={{
                minWidth: '220px',
                backgroundColor: 'white',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #eee',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
              }}>
                            <img src={p.image.startsWith('/uploads') ? `${p.image}` : p.image} alt={p.name} style={{
                  width: '100%',
                  height: '140px',
                  objectFit: 'cover',
                  borderRadius: '6px'
                }} />
                            <div style={{
                  marginTop: '0.8rem',
                  fontWeight: 'bold',
                  height: '2.8em',
                  overflow: 'hidden'
                }}>{p.name}</div>
                            <div style={{
                  color: 'var(--color-primary)',
                  fontWeight: 'bold',
                  margin: '0.6rem 0',
                  fontSize: '1.1rem'
                }}>Rs. {p.price}</div>
                            <button onClick={() => addToCart(p)} style={{
                  width: '100%',
                  padding: '0.6rem',
                  backgroundColor: 'var(--color-secondary)',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}>Add to Bag</button>
                          </div>)}
                      </div>}
                  </div>}
              </div>)}
            <div ref={messagesEndRef} />
        </div>

        {/* 6 Bubbles */}
        <div style={{
        padding: '1.5rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1rem',
        backgroundColor: '#fff',
        borderTop: '1px solid #eee'
      }}>
             {commonQuestions.map((chip, idx) => <button key={idx} type="button" onClick={() => triggerSend(chip)} style={{
          padding: '0.8rem',
          borderRadius: '8px',
          border: '1px solid var(--color-primary)',
          backgroundColor: '#FFF2F2',
          color: 'var(--color-primary)',
          fontSize: '0.9rem',
          cursor: 'pointer',
          textAlign: 'center',
          fontWeight: 'bold',
          transition: 'all 0.2s'
        }}>
                   {chip}
                </button>)}
        </div>

        {/* Input */}
        <form onSubmit={e => {
        e.preventDefault();
        triggerSend(input);
      }} style={{
        display: 'flex',
        padding: '1.5rem',
        backgroundColor: '#f9f9f9',
        borderTop: '1px solid var(--color-border)'
      }}>
          <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message or select a command above..." style={{
          flex: 1,
          padding: '1.2rem',
          border: '1px solid var(--color-border)',
          borderRadius: '30px',
          outline: 'none',
          fontSize: '1rem'
        }} />
          <button type="submit" className="btn btn-primary" style={{
          marginLeft: '1rem',
          borderRadius: '30px',
          padding: '0 2.5rem',
          fontSize: '1.1rem'
        }}>Enter</button>
        </form>
      </div>
    </div>;
};

export default VirtualShopperPage;
