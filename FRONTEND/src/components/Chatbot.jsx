import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am the Grievance Assistant. Would you like me to help you lodge a complaint? (Reply YES or NO)' }
  ]);
  const [input, setInput] = useState('');
  const [step, setStep] = useState('ASK_INTENT');
  const [gatheredData, setGatheredData] = useState({});
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      const res = await axios.post('http://localhost:5000/api/chat/ask', {
        message: input,
        step,
        gatheredData
      });

      const { reply, step: newStep, gatheredData: newData } = res.data;
      
      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
      setStep(newStep);
      setGatheredData(newData);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I am facing connectivity issues.' }]);
    }
  };

  const handleCopyId = () => {
    // Optionally we can copy it, but it handles just closing
    setIsOpen(false);
  };

  return (
    <div className="chatbot-widget">
      {!isOpen && (
        <div className="chatbot-btn" onClick={() => setIsOpen(true)}>
          <MessageSquare size={30} />
        </div>
      )}

      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <span>Grievance Assistant</span>
            <X size={20} style={{ cursor: 'pointer' }} onClick={() => setIsOpen(false)} />
          </div>
          
          <div className="chat-body">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            {step === 'READY_TO_SUBMIT' && (
              <button className="btn btn-accent" onClick={handleCopyId} style={{ alignSelf: 'center', marginTop: '10px' }}>
                Done / Close
              </button>
            )}
            <div ref={bottomRef} />
          </div>

          <form className="chat-input" onSubmit={sendMessage}>
            <input 
              type="text" 
              placeholder="Type your message..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={step === 'READY_TO_SUBMIT'}
            />
            <button type="submit" disabled={step === 'READY_TO_SUBMIT'}><Send size={20} /></button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
