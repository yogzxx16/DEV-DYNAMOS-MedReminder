import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function AddMedication({ onAdd, t }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [frequency, setFrequency] = useState(1);
  const [initialStock, setInitialStock] = useState(7);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !time) return;
    onAdd({ name, time, frequency, initialStock: parseInt(initialStock) });
    setName('');
    setTime('');
    setFrequency(1);
    setInitialStock(7);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="glass-panel"
        style={{
          width: '100%',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          color: 'var(--text-secondary)',
          fontSize: '1.2rem',
          fontWeight: 600,
          background: 'rgba(30, 41, 59, 0.4)',
          marginBottom: '2rem'
        }}
      >
        <Plus size={24} />
        {t.add_med}
      </button>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3>{t.add_med}</h3>
        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', padding: 0 }}><X color="var(--text-secondary)" /></button>
      </div>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t.name}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder={t.name}
            autoFocus
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t.time}</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="input-field"
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t.freq}</label>
            <input
              type="number"
              min="1"
              max="10"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="input-field"
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t.stock_left}</label>
            <input
              type="number"
              min="1"
              value={initialStock}
              onChange={(e) => setInitialStock(e.target.value)}
              className="input-field"
            />
          </div>
        </div>
        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
          {t.save}
        </button>
      </form>
    </div>
  );
}
