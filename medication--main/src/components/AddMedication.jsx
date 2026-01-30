import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function AddMedication({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [time, setTime] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !time) return;
    onAdd({ name, time });
    setName('');
    setTime('');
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
        Add New Medication
      </button>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3>New Medication</h3>
        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', padding: 0 }}><X color="var(--text-secondary)" /></button>
      </div>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Name</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder="e.g. Aspirin"
            autoFocus
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Time</label>
          <input 
            type="time" 
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="input-field"
          />
        </div>
        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
          Save Medication
        </button>
      </form>
    </div>
  );
}
