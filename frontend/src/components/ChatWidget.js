import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/api';

const ChatWidget = ({ embedded = false }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(embedded); // Always open if embedded, toggleable if floating
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom of messages
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    // Add user message to chat
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Call the RAG API
      const response = await apiService.queryRAG({
        query: inputValue,
        user_id: localStorage.getItem('user_id') || null
      });

      const botMessage = {
        id: Date.now() + 1,
        text: response.data.response,
        sender: 'bot',
        sources: response.data.sources,
        timestamp: new Date()
      };

      // Add bot response to chat
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);

      const errorMessage = {
        id: Date.now() + 1,
        text: 'Sorry, I encountered an error processing your request. Please try again.',
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleChat = () => {
    if (!embedded) {
      setIsOpen(!isOpen);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (embedded) {
    // Embedded chat widget
    return (
      <div className="chat-widget embedded">
        <div className="chat-header">
          <h3>Textbook Assistant</h3>
        </div>

        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="welcome-message">
              <p>Hello! I'm your AI assistant for the AI-Native Robotics Textbook.</p>
              <p>Ask me anything about Physical AI, ROS2, Gazebo, Isaac Sim, VLA, Humanoid Robotics, or any other topic from the textbook.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender}`}
              >
                <div className="message-content">
                  <div className="message-text">{message.text}</div>
                  {message.sources && message.sources.length > 0 && (
                    <div className="message-sources">
                      <details>
                        <summary>Sources</summary>
                        <ul>
                          {message.sources.map((source, idx) => (
                            <li key={idx}>{source}</li>
                          ))}
                        </ul>
                      </details>
                    </div>
                  )}
                  <div className="message-time">{formatTime(message.timestamp)}</div>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="message bot">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question about the textbook..."
            rows="2"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="send-button"
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>

        <style jsx>{`
          .chat-widget.embedded {
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            height: 500px;
            background: white;
          }

          .chat-header {
            background: #4f6fef;
            color: white;
            padding: 1rem;
            font-weight: bold;
          }

          .chat-header h3 {
            margin: 0;
            font-size: 1.1rem;
          }

          .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 1rem;
            display: flex;
            flex-direction: column;
            gap: 1rem;
            background: #fafafa;
          }

          .welcome-message {
            text-align: center;
            color: #666;
            padding: 2rem 1rem;
          }

          .welcome-message p {
            margin: 0.5rem 0;
          }

          .message {
            display: flex;
            max-width: 85%;
          }

          .message.user {
            align-self: flex-end;
            flex-direction: row-reverse;
          }

          .message.bot {
            align-self: flex-start;
          }

          .message-content {
            display: flex;
            flex-direction: column;
            max-width: 100%;
          }

          .message-text {
            padding: 0.75rem 1rem;
            border-radius: 18px;
            margin-bottom: 0.25rem;
            word-wrap: break-word;
            white-space: pre-wrap;
          }

          .message.user .message-text {
            background: #4f6fef;
            color: white;
            border-bottom-right-radius: 4px;
          }

          .message.bot .message-text {
            background: white;
            color: #333;
            border: 1px solid #e0e0e0;
            border-bottom-left-radius: 4px;
          }

          .message-time {
            font-size: 0.7rem;
            color: #999;
            text-align: right;
            margin-top: 0.25rem;
          }

          .message-sources {
            margin-top: 0.5rem;
            padding: 0.5rem;
            background: rgba(79, 111, 239, 0.1);
            border-radius: 8px;
            font-size: 0.8rem;
          }

          .message-sources summary {
            cursor: pointer;
            color: #4f6fef;
            font-weight: 500;
          }

          .message-sources ul {
            margin: 0.25rem 0 0 0;
            padding-left: 1rem;
            list-style-type: disc;
          }

          .message-sources li {
            margin: 0.25rem 0;
            word-break: break-word;
          }

          .message.user .message-time {
            text-align: left;
          }

          .typing-indicator {
            display: flex;
            padding: 0.75rem 1rem;
          }

          .typing-indicator span {
            height: 8px;
            width: 8px;
            background: #999;
            border-radius: 50%;
            display: inline-block;
            margin: 0 2px;
            animation: typing 1.4s infinite ease-in-out;
          }

          .typing-indicator span:nth-child(2) {
            animation-delay: 0.2s;
          }

          .typing-indicator span:nth-child(3) {
            animation-delay: 0.4s;
          }

          @keyframes typing {
            0%, 60%, 100% { transform: translateY(0); }
            30% { transform: translateY(-5px); }
          }

          .chat-input-area {
            padding: 1rem;
            border-top: 1px solid #e0e0e0;
            background: white;
            display: flex;
            gap: 0.5rem;
          }

          .chat-input-area textarea {
            flex: 1;
            padding: 0.75rem;
            border: 1px solid #ddd;
            border-radius: 18px;
            resize: none;
            font-family: inherit;
            font-size: 1rem;
          }

          .chat-input-area textarea:focus {
            outline: none;
            border-color: #4f6fef;
          }

          .send-button {
            background: #4f6fef;
            color: white;
            border: none;
            border-radius: 18px;
            padding: 0.75rem 1.25rem;
            cursor: pointer;
            font-weight: 500;
          }

          .send-button:disabled {
            background: #ccc;
            cursor: not-allowed;
          }
        `}</style>
      </div>
    );
  }

  // Floating chat widget
  return (
    <div className={`chat-widget floating ${isOpen ? 'open' : 'closed'}`}>
      {isOpen ? (
        <div className="chat-container">
          <div className="chat-header" onClick={toggleChat}>
            <h3>Textbook Assistant</h3>
            <button className="close-button" onClick={toggleChat}>×</button>
          </div>

          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="welcome-message">
                <p>Hello! I'm your AI assistant for the AI-Native Robotics Textbook.</p>
                <p>Ask me anything about the content.</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${message.sender}`}
                >
                  <div className="message-content">
                    <div className="message-text">{message.text}</div>
                    <div className="message-time">{formatTime(message.timestamp)}</div>
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="message bot">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question..."
              rows="2"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="send-button"
            >
              {isLoading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      ) : (
        <button className="chat-toggle" onClick={toggleChat}>
          💬
        </button>
      )}

      <style jsx>{`
        .chat-widget.floating {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 1000;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
        }

        .chat-container {
          width: 350px;
          height: 500px;
          display: flex;
          flex-direction: column;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          background: white;
          border: 1px solid #e0e0e0;
        }

        .chat-header {
          background: #4f6fef;
          color: white;
          padding: 1rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
        }

        .chat-header h3 {
          margin: 0;
          font-size: 1rem;
          font-weight: 600;
        }

        .close-button {
          background: none;
          border: none;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: #fafafa;
        }

        .welcome-message {
          text-align: center;
          color: #666;
          padding: 2rem 1rem;
        }

        .welcome-message p {
          margin: 0.5rem 0;
        }

        .message {
          display: flex;
          max-width: 85%;
        }

        .message.user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .message.bot {
          align-self: flex-start;
        }

        .message-content {
          display: flex;
          flex-direction: column;
          max-width: 100%;
        }

        .message-text {
          padding: 0.75rem 1rem;
          border-radius: 18px;
          margin-bottom: 0.25rem;
          word-wrap: break-word;
          white-space: pre-wrap;
        }

        .message.user .message-text {
          background: #4f6fef;
          color: white;
          border-bottom-right-radius: 4px;
        }

        .message.bot .message-text {
          background: white;
          color: #333;
          border: 1px solid #e0e0e0;
          border-bottom-left-radius: 4px;
        }

        .message-time {
          font-size: 0.7rem;
          color: #999;
          text-align: right;
          margin-top: 0.25rem;
        }

        .message.user .message-time {
          text-align: left;
        }

        .typing-indicator {
          display: flex;
          padding: 0.75rem 1rem;
        }

        .typing-indicator span {
          height: 8px;
          width: 8px;
          background: #999;
          border-radius: 50%;
          display: inline-block;
          margin: 0 2px;
          animation: typing 1.4s infinite ease-in-out;
        }

        .typing-indicator span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .typing-indicator span:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes typing {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }

        .chat-input-area {
          padding: 1rem;
          border-top: 1px solid #e0e0e0;
          background: white;
          display: flex;
          gap: 0.5rem;
        }

        .chat-input-area textarea {
          flex: 1;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 18px;
          resize: none;
          font-family: inherit;
          font-size: 0.9rem;
        }

        .chat-input-area textarea:focus {
          outline: none;
          border-color: #4f6fef;
        }

        .send-button {
          background: #4f6fef;
          color: white;
          border: none;
          border-radius: 18px;
          padding: 0.75rem 1.25rem;
          cursor: pointer;
          font-weight: 500;
        }

        .send-button:disabled {
          background: #ccc;
          cursor: not-allowed;
        }

        .chat-toggle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: #4f6fef;
          color: white;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chat-toggle:hover {
          background: #3a56d4;
        }

        @media (max-width: 768px) {
          .chat-container {
            width: 300px;
            height: 400px;
            right: 10px;
            bottom: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default ChatWidget;