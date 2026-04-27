import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! I\'m the Media Shield assistant, powered by Gemini AI. Ask me anything about content protection, hashing, or DMCA takedowns!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bodyRef = useRef(null);

  // Auto-scroll to the latest message
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    // Add user message
    const userMsg = { role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'bot', text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Sorry, I couldn\'t connect to the server. Please try again.' },
      ]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="chatbot-widget">
      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window" id="chatbot-window">
          <div className="chat-header">
            <Bot size={22} style={{ color: 'var(--accent)' }} />
            <span style={{ flex: 1 }}>Gemini Assistant</span>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          </div>

          <div className="chat-body" ref={bodyRef}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.role === 'bot' ? 'msg-bot' : 'msg-user'}`}>
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="message msg-bot" style={{ display: 'flex', gap: '0.3rem' }}>
                <span className="pulse">●</span>
                <span className="pulse" style={{ animationDelay: '0.2s' }}>●</span>
                <span className="pulse" style={{ animationDelay: '0.4s' }}>●</span>
              </div>
            )}
          </div>

          <div className="chat-input">
            <input
              id="chatbot-input"
              type="text"
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button onClick={sendMessage} id="chatbot-send-btn">
              <Send size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button className="chat-toggle" onClick={() => setIsOpen(!isOpen)} id="chatbot-toggle-btn">
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}

export default Chatbot;
