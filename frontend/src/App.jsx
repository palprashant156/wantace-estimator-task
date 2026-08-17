import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Estimator from './pages/Estimator';
import OwnerPanel from './pages/OwnerPanel';

function App() {
  return (
    <Router>
      <header className="app-header">
        <Link to="/" className="brand">Northline Roofing & Exteriors</Link>
        <Link to="/owner" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.875rem' }}>Owner Login</Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Estimator />} />
          <Route path="/owner/*" element={<OwnerPanel />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
