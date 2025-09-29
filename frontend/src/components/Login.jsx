import React, { useState } from 'react';

// Mock API function to resolve import error.
// In a real application, this would be an API call to your backend.
const login = async (username, password) => {
  console.log(`Logging in with ${username}`);
  if (username && password) {
    // Return a mock user object on successful "login"
    return {
      username: username,
      email: `${username}@example.com`,
      first_name: 'Test',
      last_name: 'User',
      date_joined: new Date().toISOString(),
    };
  }
  throw new Error('Invalid credentials');
};

const Login = ({ onAuthSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const userData = await login(username, password);
      onAuthSuccess(userData);
    } catch (err) {
      setError('Failed to log in. Please check your credentials.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2 style={styles.title}>Login</h2>
      {error && <p style={styles.error}>{error}</p>}
      <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required style={styles.input} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={styles.input} />
      <button type="submit" style={styles.button}>Login</button>
    </form>
  );
};

const styles = {
    form: { padding: '20px' },
    title: { textAlign: 'center', marginBottom: '20px' },
    input: { width: '100%', padding: '10px', boxSizing: 'border-box', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '4px' },
    button: { width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    error: { color: 'red', textAlign: 'center', marginBottom: '10px' }
};

export default Login;