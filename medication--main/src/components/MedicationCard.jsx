import React from 'react';
import { Check, Clock, Pill } from 'lucide-react';

export default function MedicationCard({ med, onTake }) {
  const isTaken = med.takenToday;
  
  // Format time nicely (e.g., "09:00" -> "9:00 AM")
  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    const date = new Date();
    date.setHours(hours);
    date.setMinutes(minutes);
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className={`glass-panel medication-card ${isTaken ? 'taken' : ''}`} style={{
      padding: '1.5rem',
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      borderLeft: `6px solid ${isTaken ? 'var(--success-color)' : 'var(--accent-color)'}`
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Pill size={20} color={isTaken ? 'var(--success-color)' : 'var(--accent-color)'} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, textDecoration: isTaken ? 'line-through' : 'none', color: isTaken ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
            {med.name}
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <Clock size={16} />
          <span style={{ fontSize: '1.1rem' }}>{formatTime(med.time)}</span>
        </div>
      </div>

      <button 
        onClick={() => onTake(med.id)}
        disabled={isTaken}
        className="btn-primary"
        style={{
          borderRadius: '50%',
          width: '64px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          backgroundColor: isTaken ? 'var(--bg-secondary)' : 'var(--success-color)',
          border: isTaken ? '2px solid var(--success-color)' : 'none',
          boxShadow: isTaken ? 'none' : '0 4px 12px rgba(34, 197, 94, 0.4)'
        }}
        aria-label={`Mark ${med.name} as taken`}
      >
        {isTaken ? <Check size={32} color="var(--success-color)" /> : <span style={{ fontSize: '1rem', fontWeight: 900, color: 'white' }}>TAKE</span>}
      </button>

      {/* Background glow for premium feel */}
      {!isTaken && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, rgba(0,0,0,0) 70%)',
          pointerEvents: 'none',
          zIndex: 0
        }} />
      )}
    </div>
  );
}
