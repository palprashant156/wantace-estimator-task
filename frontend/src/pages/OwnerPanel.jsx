import React, { useState, useEffect } from 'react';

export default function OwnerPanel() {
  const [authHeader, setAuthHeader] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  const [view, setView] = useState('leads'); // 'leads' or 'config'
  const [leads, setLeads] = useState([]);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const token = btoa(`${username}:${password}`);
    const header = `Basic ${token}`;
    setLoading(true);
    setLoginError('');
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || '') + '/api/owner/leads', { headers: { 'Authorization': header } });
      if (res.ok) {
        setAuthHeader(header);
        const data = await res.json();
        setLeads(data);
        fetchConfig(header);
      } else {
        setLoginError('Invalid credentials');
      }
    } catch (err) {
      setLoginError('Login failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchConfig = async (header) => {
    const res = await fetch((import.meta.env.VITE_API_URL || '') + '/api/owner/config', { headers: { 'Authorization': header } });
    if (res.ok) {
      const data = await res.json();
      setConfig(data.data);
    }
  };

  const handleSaveConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || '') + '/api/owner/config', {
        method: 'PUT',
        headers: { 'Authorization': authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: config })
      });
      if (res.ok) {
        alert('Configuration saved successfully! It is now live.');
      } else {
        alert('Failed to save configuration');
      }
    } catch (err) {
      alert('Error saving configuration: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionToggle = (idx) => {
    const newConfig = { ...config };
    newConfig.questions[idx].active = !newConfig.questions[idx].active;
    setConfig(newConfig);
  };

  const handleQuestionChange = (idx, field, value) => {
    const newConfig = { ...config };
    newConfig.questions[idx][field] = value;
    setConfig(newConfig);
  };

  const handleOptionChange = (qIdx, optIdx, field, value) => {
    const newConfig = { ...config };
    newConfig.questions[qIdx].options[optIdx][field] = value;
    setConfig(newConfig);
  };

  if (!authHeader) {
    return (
      <div className="card" style={{ maxWidth: '400px', margin: '4rem auto' }}>
        <h2>Owner Login</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {loginError && <div className="error-text mb-4">{loginError}</div>}
          <button type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-4 mb-4">
        <button className={view === 'leads' ? '' : 'secondary'} onClick={() => setView('leads')}>View Leads</button>
        <button className={view === 'config' ? '' : 'secondary'} onClick={() => setView('config')}>Manage Pricing & Questions</button>
      </div>

      {view === 'leads' && (
        <div className="card">
          <h2>Captured Leads</h2>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Estimate Low</th>
                  <th>Estimate High</th>
                  <th>Answers Summary</th>
                </tr>
              </thead>
              <tbody>
                {leads.map(lead => (
                  <tr key={lead.id}>
                    <td>{new Date(lead.captured_at).toLocaleDateString()}</td>
                    <td>{lead.name}</td>
                    <td>
                      <div>{lead.phone}</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{lead.email}</div>
                    </td>
                    <td>${lead.estimate_low.toLocaleString()}</td>
                    <td>${lead.estimate_high.toLocaleString()}</td>
                    <td style={{ fontSize: '0.875rem' }}>
                      {Object.entries(lead.answers).map(([k, v]) => (
                        <div key={k}><strong>{k}:</strong> {v}</div>
                      ))}
                    </td>
                  </tr>
                ))}
                {leads.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center">No leads captured yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'config' && config && (
        <div className="card">
          <div className="flex justify-between align-center mb-4">
            <h2>Manage Configuration</h2>
            <button onClick={handleSaveConfig} disabled={loading}>Save Live Changes</button>
          </div>
          
          <div style={{ background: 'var(--background)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '2rem' }}>
            <p><strong>Note:</strong> Changes made here will immediately affect the public estimator once saved. Please be careful.</p>
          </div>

          <h3>Questions & Rates</h3>
          {config.questions.map((q, qIdx) => (
            <div key={q.key} style={{ border: '1px solid var(--border)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
              <div className="flex justify-between align-center mb-4">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input type="checkbox" checked={q.active} onChange={() => handleQuestionToggle(qIdx)} />
                  <span style={{ fontWeight: 600 }}>Active</span>
                </div>
                <div style={{ color: 'var(--text-muted)' }}>Key: {q.key} ({q.type})</div>
              </div>
              
              <div className="form-group">
                <label>Question Label</label>
                <input type="text" value={q.label} onChange={e => handleQuestionChange(qIdx, 'label', e.target.value)} />
              </div>

              {q.options && (
                <div className="mt-4">
                  <h4>Options</h4>
                  <table style={{ marginTop: '0.5rem' }}>
                    <thead>
                      <tr>
                        <th>Value</th>
                        <th>Label</th>
                        <th>Rate / Multiplier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {q.options.map((opt, optIdx) => (
                        <tr key={opt.value}>
                          <td>{opt.value}</td>
                          <td>
                            <input type="text" value={opt.label} onChange={e => handleOptionChange(qIdx, optIdx, 'label', e.target.value)} />
                          </td>
                          <td>
                            {opt.rate_per_sqft !== undefined && (
                              <div className="flex align-center gap-4">
                                <span>Rate:</span>
                                <input type="number" step="0.01" value={opt.rate_per_sqft} onChange={e => handleOptionChange(qIdx, optIdx, 'rate_per_sqft', parseFloat(e.target.value))} style={{ width: '100px' }} />
                              </div>
                            )}
                            {opt.tear_off_per_sqft !== undefined && (
                              <div className="flex align-center gap-4">
                                <span>Tear Off:</span>
                                <input type="number" step="0.01" value={opt.tear_off_per_sqft} onChange={e => handleOptionChange(qIdx, optIdx, 'tear_off_per_sqft', parseFloat(e.target.value))} style={{ width: '100px' }} />
                              </div>
                            )}
                            {opt.multiplier !== undefined && (
                              <div className="flex align-center gap-4">
                                <span>Mult:</span>
                                <input type="number" step="0.01" value={opt.multiplier} onChange={e => handleOptionChange(qIdx, optIdx, 'multiplier', parseFloat(e.target.value))} style={{ width: '100px' }} />
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
