import { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const API_WS_ENDPOINT = '/chat';

export default function Chat({ username }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [users, setUsers] = useState(new Set([username]));
  const clientRef = useRef(null);

  useEffect(() => {
    const socket = new SockJS(API_WS_ENDPOINT);
    const client = new Client();
    client.webSocketFactory = () => socket;
    client.brokerURL = 'ws://localhost:8080/chat';
    client.connectHeaders = {};
    client.debug = (msg) => console.log(msg);

    client.onConnect = () => {
      setConnected(true);
      client.publish({
        destination: '/app/chat.addUser',
        body: JSON.stringify({
          type: 'JOIN',
          sender: username,
          content: `${username} joined`,
        }),
      });
    };

    client.onStompError = (frame) => {
      console.error('STOMP error:', frame);
    };

    client.onWebSocketError = (event) => {
      console.error('WebSocket error:', event);
    };

    client.subscribe('/topic/public', (message) => {
      const chatMessage = JSON.parse(message.body);
      setMessages((prev) => [...prev, chatMessage]);
      if (chatMessage.type === 'JOIN') {
        setUsers((prev) => new Set(prev).add(chatMessage.sender));
      } else if (chatMessage.type === 'LEAVE') {
        setUsers((prev) => {
          const next = new Set(prev);
          next.delete(chatMessage.sender);
          return next;
        });
      }
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (client.connected) {
        client.publish({
          destination: '/app/chat.leave',
          body: JSON.stringify({
            type: 'LEAVE',
            sender: username,
            content: `${username} left`,
          }),
        });
      }
      client.deactivate();
    };
  }, [username]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim() || !clientRef.current?.connected) return;

    clientRef.current.publish({
      destination: '/app/chat.sendMessage',
      body: JSON.stringify({
        type: 'CHAT',
        sender: username,
        content: input,
      }),
    });
    setInput('');
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.h1}>Blabla</h1>
        <div style={styles.userInfo}>
          <span style={styles.badge}>Online: {users.size}</span>
          <span style={styles.me}>You: {username}</span>
        </div>
      </header>

      <div style={styles.messagesArea}>
        <ul style={styles.messagesList}>
          {messages.map((msg, idx) => (
            <li key={idx} style={styles.messageItem}>
              <div style={styles.messageBubble}>
                <strong style={styles.senderName}>{msg.sender}:</strong>
                <span style={styles.messageText}>{msg.content}</span>
                <div style={styles.timestamp}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={sendMessage} style={styles.form}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          disabled={!connected}
          style={styles.input}
        />
        <button type="submit" disabled={!connected || !input.trim()} style={styles.sendButton}>
          Send
        </button>
      </form>

      {!connected && (
        <p style={styles.disconnected}>Connecting…</p>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    fontFamily: 'system-ui, sans-serif',
    backgroundColor: '#f8fafc',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
  },
  h1: {
    margin: 0,
    fontSize: '20px',
    color: '#0f172a',
  },
  userInfo: {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    fontSize: '14px',
    color: '#64748b',
  },
  badge: {
    display: 'inline-block',
    padding: '2px 8px',
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderRadius: '12px',
    fontWeight: 600,
  },
  me: {
    marginLeft: 'auto',
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  messagesList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
  },
  messageItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  messageBubble: {
    maxWidth: '70%',
    padding: '10px 14px',
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  },
  senderName: {
    color: '#2563eb',
    fontSize: '13px',
    fontWeight: 700,
    marginBottom: '4px',
    display: 'block',
  },
  messageText: {
    color: '#1e293b',
    fontSize: '15px',
    wordBreak: 'break-word',
  },
  timestamp: {
    fontSize: '11px',
    color: '#94a3b8',
    marginTop: '4px',
    textAlign: 'right',
  },
  form: {
    padding: '16px 24px',
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    gap: '12px',
  },
  input: {
    flex: 1,
    padding: '10px 16px',
    fontSize: '15px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    outline: 'none',
  },
  sendButton: {
    padding: '10px 24px',
    fontSize: '15px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 500,
  },
  disconnected: {
    textAlign: 'center',
    color: '#94a3b8',
    marginTop: '16px',
  },
};