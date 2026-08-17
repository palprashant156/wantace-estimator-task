import React, { useState, useEffect } from 'react';

export default function Estimator() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [step, setStep] = useState(0); // 0: intro, 1..n: questions, n+1: contact, n+2: result
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch((import.meta.env.VITE_API_URL || '') + '/api/config/active')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load estimator');
        return res.json();
      })
      .then(data => {
        setConfig(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center mt-4">Loading estimator...</div>;
  if (error) return <div className="text-center mt-4 error-text">{error}</div>;
  if (!config) return null;

  const questions = config.questions || [];
  const totalSteps = questions.length + 1; // questions + contact step

  const handleNext = () => {
    // Validate current step
    if (step > 0 && step <= questions.length) {
      const q = questions[step - 1];
      if (q.required && !answers[q.key]) {
        alert('Please answer the question to continue.');
        return;
      }
      if (q.type === 'number') {
        const val = Number(answers[q.key]);
        if (q.min !== undefined && val < q.min) {
          alert(`Minimum value is ${q.min}`);
          return;
        }
        if (q.max !== undefined && val > q.max) {
          alert(`Maximum value is ${q.max}`);
          return;
        }
      }
    }
    setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contact.name || !contact.phone || !contact.email) {
      alert('Please fill out all contact fields');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || '') + '/api/estimator/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, contact })
      });
      if (!res.ok) throw new Error('Failed to calculate estimate');
      const data = await res.json();
      setResult(data);
      setStep(totalSteps + 1); // move to result step
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: config.business.currency }).format(val);
  };

  return (
    <div className="card">
      {step === 0 && (
        <div className="text-center">
          <h2>Get a Free Roofing Estimate</h2>
          <p>Answer a few quick questions about your home and we'll give you an instant estimate.</p>
          <button onClick={() => setStep(1)}>Start Estimate</button>
        </div>
      )}

      {step > 0 && step <= questions.length && (
        <div>
          <div className="flex justify-between align-center mb-4 text-muted">
            <span>Step {step} of {totalSteps}</span>
            <span>{Math.round(((step - 1) / totalSteps) * 100)}% Complete</span>
          </div>
          
          <div className="form-group">
            <label>{questions[step - 1].label}</label>
            {questions[step - 1].type === 'number' && (
              <input
                type="number"
                value={answers[questions[step - 1].key] || ''}
                onChange={e => setAnswers({...answers, [questions[step - 1].key]: e.target.value})}
                placeholder={`e.g. ${questions[step-1].min || 1000} ${questions[step-1].unit || ''}`}
              />
            )}
            {questions[step - 1].type === 'select' && (
              <select
                value={answers[questions[step - 1].key] || ''}
                onChange={e => setAnswers({...answers, [questions[step - 1].key]: e.target.value})}
              >
                <option value="">Select an option...</option>
                {questions[step - 1].options.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            )}
          </div>

          <div className="flex gap-4 mt-4">
            <button className="secondary" onClick={handleBack}>Back</button>
            <button onClick={handleNext}>Next</button>
          </div>
        </div>
      )}

      {step === totalSteps && (
        <div>
          <div className="flex justify-between align-center mb-4 text-muted">
            <span>Step {step} of {totalSteps}</span>
            <span>{Math.round(((step - 1) / totalSteps) * 100)}% Complete</span>
          </div>
          <h2>Where should we send your estimate?</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" required value={contact.name} onChange={e => setContact({...contact, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" required value={contact.phone} onChange={e => setContact({...contact, phone: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" required value={contact.email} onChange={e => setContact({...contact, email: e.target.value})} />
            </div>
            <div className="flex gap-4 mt-4">
              <button type="button" className="secondary" onClick={handleBack}>Back</button>
              <button type="submit" disabled={submitting}>
                {submitting ? 'Calculating...' : 'Get My Estimate'}
              </button>
            </div>
          </form>
        </div>
      )}

      {step > totalSteps && result && (
        <div className="estimate-result">
          <h2>Your Estimate is Ready</h2>
          <p>Based on the details you provided, here is your estimated cost range:</p>
          <div className="estimate-price">
            {formatCurrency(result.estimate_low)} - {formatCurrency(result.estimate_high)}
          </div>
          <p className="text-muted">A representative from {config.business.name} will contact you shortly at {contact.phone}.</p>
          <button className="secondary mt-4" onClick={() => window.location.reload()}>Start Over</button>
        </div>
      )}
    </div>
  );
}
