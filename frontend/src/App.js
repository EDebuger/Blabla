import { useState } from 'react';
import Chat from './components/Chat';

function App() {
  const [username, setUsername] = useState('');

  if (!username) {
    return (
      <div style={styles.joinScreen}>
        <h1>Blabla</h1>
        <p>Join the chat</p>
        <input
          type="text"
          placeholder="Your username"
          autoFocus
          style={styles.usernameInput}
          onChange={(e) => setUsername(e.target.value.trim())}
          onKeyPress={(e) => e.key === 'Enter' && username.length > 0}
        />
        <button style={styles.joinButton} onClick={() => username.length > 0}>
          Join
        </button>
      </div>
    );
  }

  return <Chat username={username} />;
}

const styles = {
  joinScreen: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    fontFamily: 'system-ui, sans-serif',
    backgroundColor: '#f5f5f5',
  },
  usernameInput: {
    padding: '10px 16px',
    fontSize: '16px',
    marginBottom: '12px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    width: '260px',
    boxSizing: 'border-box',
  },
  joinButton: {
    padding: '10px 24px',
    fontSize: '16px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};

export default App;