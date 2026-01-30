import React, { useState } from 'react';
import { Check, Camera, Trash2, Edit2 } from 'lucide-react';
import CameraModal from './CameraModal';
import EditMedicationModal from './EditMedicationModal';

export default function MedicationCard({ med, onTake, onDelete, onEdit, t, language }) {
  const [showCamera, setShowCamera] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const takenCount = med.takenCount || 0;
  const frequency = med.frequency || 1;
  const isTaken = takenCount >= frequency;
  const progress = Math.min(takenCount, frequency) / frequency * 100;

  // Format time nicely (e.g., "09:00" -> "9:00 AM")
  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    const date = new Date();
    date.setHours(hours);
    date.setMinutes(minutes);
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const handleVerify = (photoData) => {
    onTake(med.id, photoData);
    setShowCamera(false);
  };

  return (
    <>
      <div className={`glass-panel medication-card ${isTaken ? 'taken' : ''}`} style={{
        padding: '1.5rem',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        borderLeft: `6px solid ${isTaken ? 'var(--success-color)' : 'var(--accent-color)'} `
      }}>
        <div style={{ flex: 1, position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--accent-color)' }}>💊</span> {med.name}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.2rem' }}>
                <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  🕒 {formatTime(med.time)} • {frequency}x/day
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setShowEdit(true)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '0.5rem'
                }}
                title={t.edit_med}
              >
                <Edit2 size={20} />
              </button>
              <button
                onClick={() => {
                  if (window.confirm(t.delete + ' ' + med.name + '?')) {
                    onDelete(med.id);
                  }
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '0.5rem'
                }}
                title={t.delete}
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>

          {/* Frequency Progress */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <div style={{
              width: '100px',
              height: '6px',
              background: 'rgba(0,0,0,0.1)',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${progress}% `,
                height: '100%',
                background: isTaken ? 'var(--success-color)' : 'var(--accent-color)',
                transition: 'width 0.5s ease'
              }} />
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: isTaken ? 'var(--success-color)' : 'var(--text-primary)' }}>
              {takenCount} / {frequency} {isTaken ? t.taken : ''}
            </span>
          </div>

          {/* Stock Display */}
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', textTransform: 'uppercase' }}>{t.stock_left}</span>
              <span style={{
                fontSize: '1.1rem',
                fontWeight: '800',
                color: (med.stockLeft || 0) <= 2 ? 'var(--danger-color)' : 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}>
                📦 {med.stockLeft || 0}
                {(med.stockLeft || 0) <= 2 && <span style={{ fontSize: '0.7rem' }}>⚠️</span>}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', textTransform: 'uppercase' }}>{t.tablets_used}</span>
              <span style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                ✅ {med.takenCount || 0}
              </span>
            </div>
          </div>

          {med.takenPhotos && med.takenPhotos.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.8rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', textTransform: 'uppercase' }}>{t.verify_proof}</span>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {med.takenPhotos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Proof ${index + 1}`}
                    style={{ width: '48px', height: '48px', borderRadius: '10px', border: '2px solid var(--success-color)', objectFit: 'cover' }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>


        <button
          onClick={() => takenCount < frequency && setShowCamera(true)}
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
            backgroundColor: isTaken ? '#f0fdf4' : 'var(--accent-color)',
            border: isTaken ? '2px solid var(--success-color)' : 'none',
            boxShadow: isTaken ? 'none' : '0 10px 15px -3px rgba(22, 163, 74, 0.4)',
            cursor: isTaken ? 'default' : 'pointer',
            position: 'relative',
            zIndex: 2,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          aria-label={`Mark ${med.name} as taken`}
        >
          {isTaken ? <Check size={32} color="var(--success-color)" /> : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 900, color: 'white' }}>{takenCount + 1}/{frequency}</span>
              <Camera size={20} color="white" />
              <span style={{ fontSize: '0.5rem', fontWeight: 900, color: 'white' }}>{t.verify}</span>
            </div>
          )}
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
            background: 'radial-gradient(circle, rgba(22, 163, 74, 0.05) 0%, rgba(0,0,0,0) 70%)',
            pointerEvents: 'none',
            zIndex: 0
          }} />
        )}
      </div >

      {showCamera && (
        <CameraModal
          onClose={() => setShowCamera(false)}
          onVerify={handleVerify}
        />
      )
      }
      {showEdit && (
        <EditMedicationModal
          med={med}
          onSave={onEdit}
          onClose={() => setShowEdit(false)}
          t={t}
          language={language}
        />
      )}
    </>
  );
}
