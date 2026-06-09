import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [token, setToken] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [target, setTarget] = useState('');
  const [hashValue, setHashValue] = useState('');
  const [prompt, setPrompt] = useState('');
  const [url, setUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('port');
  const [authError, setAuthError] = useState('');

  const API_URL = 'http://localhost:8000';

  useEffect(() => {
    const savedToken = localStorage.getItem('techlord_token');
    if (savedToken) {
      setToken(savedToken);
      setIsLoggedIn(true);
    }
  }, []);

  const formatResult = (data, toolName) => {
    if (toolName === 'port_scanner') {
      const ports = data.open_ports || [];
      if (ports.length === 0) {
        return '╔════════════════════════════════════════════════════════════╗\n' +
               '║                    🔍 SCAN RESULTS 🔍                      ║\n' +
               '╠════════════════════════════════════════════════════════════╣\n' +
               '║                                                            ║\n' +
               `║  🎯 Target: ${data.target || 'N/A'}\n` +
               '║  📊 Status: ❌ NO OPEN PORTS FOUND                         ║\n' +
               '║                                                            ║\n' +
               '╚════════════════════════════════════════════════════════════╝';
      }
      
      let portsText = '';
      ports.forEach(p => {
        portsText += `║  🔓 Port ${p.port} : ${p.service}\n`;
      });
      
      return '╔════════════════════════════════════════════════════════════╗\n' +
             '║                    🔍 SCAN RESULTS 🔍                      ║\n' +
             '╠════════════════════════════════════════════════════════════╣\n' +
             '║                                                            ║\n' +
             `║  🎯 Target: ${data.target || 'N/A'}\n` +
             '║                                                            ║\n' +
             `║  📊 Open Ports Found: ${data.count || 0}\n` +
             '║                                                            ║\n' +
             portsText +
             '║                                                            ║\n' +
             '╚════════════════════════════════════════════════════════════╝';
    }
    
    if (toolName === 'hash_cracker') {
      const found = data.password_found;
      return '╔════════════════════════════════════════════════════════════╗\n' +
             '║                    🔐 HASH CRACK RESULTS 🔐                 ║\n' +
             '╠════════════════════════════════════════════════════════════╣\n' +
             '║                                                            ║\n' +
             `║  📝 Hash Type: ${data.type || 'Unknown'}\n` +
             '║                                                            ║\n' +
             (found ? 
             `║  ✅ PASSWORD FOUND: ${found}\n` +
             '║  🔓 Status: CRACKED SUCCESSFULLY                           ║\n'
             : '║  ❌ Status: PASSWORD NOT FOUND IN WORDLIST               ║\n') +
             '║                                                            ║\n' +
             '╚════════════════════════════════════════════════════════════╝';
    }
    
    if (toolName === 'subdomain_finder') {
      const found = data.found || [];
      if (found.length === 0) {
        return '╔════════════════════════════════════════════════════════════╗\n' +
               '║                    🌐 SUBDOMAIN RESULTS 🌐                 ║\n' +
               '╠════════════════════════════════════════════════════════════╣\n' +
               '║                                                            ║\n' +
               `║  🎯 Domain: ${data.domain || 'N/A'}\n` +
               '║  📊 Status: ❌ NO SUBDOMAINS FOUND                         ║\n' +
               '║                                                            ║\n' +
               '╚════════════════════════════════════════════════════════════╝';
      }
      
      let subsText = '';
      found.forEach(s => {
        subsText += `║  🌐 ${s.subdomain} → ${s.ip}\n`;
      });
      
      return '╔════════════════════════════════════════════════════════════╗\n' +
             '║                    🌐 SUBDOMAIN RESULTS 🌐                 ║\n' +
             '╠════════════════════════════════════════════════════════════╣\n' +
             '║                                                            ║\n' +
             `║  🎯 Domain: ${data.domain || 'N/A'}\n` +
             '║                                                            ║\n' +
             `║  📊 Found: ${data.count || 0} subdomains\n` +
             '║                                                            ║\n' +
             subsText +
             '║                                                            ║\n' +
             '╚════════════════════════════════════════════════════════════╝';
    }
    
    if (toolName === 'ai_image') {
      return '╔════════════════════════════════════════════════════════════╗\n' +
             '║                    🎨 AI IMAGE GENERATED 🎨                 ║\n' +
             '╠════════════════════════════════════════════════════════════╣\n' +
             '║                                                            ║\n' +
             `║  🖼️ Prompt: ${data.prompt || 'N/A'}\n` +
             '║  ✅ Status: IMAGE GENERATED                                ║\n' +
             '║                                                            ║\n' +
             `║  🔗 URL: ${data.image_url || 'N/A'}\n` +
             '║                                                            ║\n' +
             '║  💡 Click the URL above to view/download your image        ║\n' +
             '║                                                            ║\n' +
             '╚════════════════════════════════════════════════════════════╝';
    }
    
    if (toolName === 'url_scanner') {
      const safe = data.safe;
      return '╔════════════════════════════════════════════════════════════╗\n' +
             '║                    🔗 URL SCAN RESULTS 🔗                   ║\n' +
             '╠════════════════════════════════════════════════════════════╣\n' +
             '║                                                            ║\n' +
             `║  🌐 URL: ${data.url || 'N/A'}\n` +
             '║                                                            ║\n' +
             `║  📡 Status Code: ${data.status_code || 'N/A'}\n` +
             `║  🖥️ Server: ${data.server || 'Unknown'}\n` +
             '║                                                            ║\n' +
             (safe ? 
             '║  ✅ VERDICT: SAFE - No immediate threats detected         ║\n'
             : '║  ⚠️ VERDICT: SUSPICIOUS - Exercise caution              ║\n') +
             (data.error ? `║  ❌ Error: ${data.error}\n` : '') +
             '║                                                            ║\n' +
             '╚════════════════════════════════════════════════════════════╝';
    }
    
    if (toolName === 'phone_lookup') {
      return '╔════════════════════════════════════════════════════════════╗\n' +
             '║                    📱 PHONE LOOKUP RESULTS 📱               ║\n' +
             '╠════════════════════════════════════════════════════════════╣\n' +
             '║                                                            ║\n' +
             `║  📞 Number: ${data.number || 'N/A'}\n` +
             `║  🌍 Country: ${data.country || 'Unknown'}\n` +
             `║  📏 Length: ${data.length || 0} digits\n` +
             '║                                                            ║\n' +
             (data.is_valid ?
             '║  ✅ Status: VALID PHONE NUMBER FORMAT                      ║\n'
             : '║  ⚠️ Status: INVALID FORMAT - Check country code         ║\n') +
             '║                                                            ║\n' +
             '╚════════════════════════════════════════════════════════════╝';
    }
    
    return JSON.stringify(data, null, 2);
  };

  const apiCall = async (endpoint, params, toolName) => {
    setLoading(true);
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_URL}${endpoint}?${queryString}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      const formatted = formatResult(data, toolName);
      setResult(formatted);
    } catch (error) {
      setResult(`Error: ${error.message}`);
    }
    setLoading(false);
  };

  const runPortScan = () => apiCall('/api/scan/port', { target }, 'port_scanner');
  const runHashCrack = () => apiCall('/api/scan/hash', { hash_value: hashValue }, 'hash_cracker');
  const runSubdomainScan = () => apiCall('/api/scan/subdomain', { domain: target }, 'subdomain_finder');
  const runAiImage = () => apiCall('/api/ai/image', { prompt }, 'ai_image');
  const runUrlScan = () => apiCall('/api/scan/url', { url }, 'url_scanner');
  const runPhoneLookup = () => apiCall('/api/lookup/phone', { number: phoneNumber }, 'phone_lookup');

  const handleRegister = async () => {
    setLoading(true);
    setAuthError('');
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok) {
        setToken(data.access_token);
        localStorage.setItem('techlord_token', data.access_token);
        setIsLoggedIn(true);
        setResult('');
      } else {
        setAuthError(data.detail || 'Registration failed');
      }
    } catch (error) {
      setAuthError(`Error: ${error.message}`);
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    setAuthError('');
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok) {
        setToken(data.access_token);
        localStorage.setItem('techlord_token', data.access_token);
        setIsLoggedIn(true);
        setResult('');
      } else {
        setAuthError(data.detail || 'Login failed');
      }
    } catch (error) {
      setAuthError(`Error: ${error.message}`);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('techlord_token');
    setIsLoggedIn(false);
    setResult('');
    setUsername('');
    setPassword('');
  };

  if (!isLoggedIn) {
    return (
      <div className="container">
        <div className="banner">
          <pre className="ascii">
{`╔══════════════════════════════════════════════════════════╗
║     ████████╗███████╗ ██████╗██╗  ██╗     ██╗      ██████╗ ██████╗ ██████╗ 
║     ╚══██╔══╝██╔════╝██╔════╝██║  ██║     ██║     ██╔═══██╗██╔══██╗██╔══██╗
║        ██║   █████╗  ██║     ███████║     ██║     ██║   ██║██████╔╝██║  ██║
║        ██║   ██╔══╝  ██║     ██╔══██║     ██║     ██║   ██║██╔══██╗██║  ██║
║        ██║   ███████╗╚██████╗██║  ██║     ███████╗╚██████╔╝██║  ██║██████╔╝
║        ╚═╝   ╚══════╝ ╚═════╝╚═╝  ╚═╝     ╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚═════╝ 
║                                                          ║
║              🔥 TECH LORD CYBER PLATFORM 🔥              ║
╚══════════════════════════════════════════════════════════╝`}
          </pre>
        </div>

        <div className="card">
          <h2>🔐 Login / Register</h2>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="button-group">
            <button onClick={handleLogin} disabled={loading}>
              {loading ? '...' : 'Login'}
            </button>
            <button onClick={handleRegister} disabled={loading}>
              {loading ? '...' : 'Register'}
            </button>
          </div>
          {authError && <pre className="error">{authError}</pre>}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🔥 TECH LORD CYBER PLATFORM 🔥</h1>
        <button className="logout" onClick={handleLogout}>Logout</button>
      </div>

      <div className="tabs">
        <button className={activeTab === 'port' ? 'active' : ''} onClick={() => setActiveTab('port')}>🔍 Port Scanner</button>
        <button className={activeTab === 'hash' ? 'active' : ''} onClick={() => setActiveTab('hash')}>🔐 Hash Cracker</button>
        <button className={activeTab === 'subdomain' ? 'active' : ''} onClick={() => setActiveTab('subdomain')}>🌐 Subdomain Finder</button>
        <button className={activeTab === 'ai' ? 'active' : ''} onClick={() => setActiveTab('ai')}>🎨 AI Image</button>
        <button className={activeTab === 'url' ? 'active' : ''} onClick={() => setActiveTab('url')}>🔗 URL Scanner</button>
        <button className={activeTab === 'phone' ? 'active' : ''} onClick={() => setActiveTab('phone')}>📱 Phone Lookup</button>
      </div>

      {activeTab === 'port' && (
        <div className="card">
          <h2>🔍 Port Scanner</h2>
          <input type="text" placeholder="Target (e.g., scanme.nmap.org)" value={target} onChange={(e) => setTarget(e.target.value)} />
          <button onClick={runPortScan} disabled={loading}>{loading ? 'Scanning...' : 'Scan Ports'}</button>
        </div>
      )}

      {activeTab === 'hash' && (
        <div className="card">
          <h2>🔐 Hash Cracker</h2>
          <input type="text" placeholder="Hash value (e.g., 5f4dcc3b5aa765d61d8327deb882cf99)" value={hashValue} onChange={(e) => setHashValue(e.target.value)} />
          <button onClick={runHashCrack} disabled={loading}>{loading ? 'Cracking...' : 'Crack Hash'}</button>
        </div>
      )}

      {activeTab === 'subdomain' && (
        <div className="card">
          <h2>🌐 Subdomain Finder</h2>
          <input type="text" placeholder="Domain (e.g., google.com)" value={target} onChange={(e) => setTarget(e.target.value)} />
          <button onClick={runSubdomainScan} disabled={loading}>{loading ? 'Finding...' : 'Find Subdomains'}</button>
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="card">
          <h2>🎨 AI Image Generator</h2>
          <input type="text" placeholder="Describe the image" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          <button onClick={runAiImage} disabled={loading}>{loading ? 'Generating...' : 'Generate Image'}</button>
        </div>
      )}

      {activeTab === 'url' && (
        <div className="card">
          <h2>🔗 URL Scanner</h2>
          <input type="text" placeholder="URL to scan" value={url} onChange={(e) => setUrl(e.target.value)} />
          <button onClick={runUrlScan} disabled={loading}>{loading ? 'Scanning...' : 'Scan URL'}</button>
        </div>
      )}

      {activeTab === 'phone' && (
        <div className="card">
          <h2>📱 Phone Lookup</h2>
          <input type="text" placeholder="Phone number (e.g., +1234567890)" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
          <button onClick={runPhoneLookup} disabled={loading}>{loading ? 'Looking up...' : 'Lookup Phone'}</button>
        </div>
      )}

      {result && (
        <div className="card">
          <h2>📊 Result</h2>
          <pre className="result">{result}</pre>
        </div>
      )}
    </div>
  );
}

export default App;