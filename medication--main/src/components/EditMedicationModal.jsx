import React, { useState } from 'react';
import { X, Save } from 'lucide-react';

export default function EditMedicationModal({ med, onSave, onClose, t, language }) {
    const [name, setName] = useState(med.name);
    const [time, setTime] = useState(med.time);
    const [frequency, setFrequency] = useState(med.frequency);
    const [stockLeft, setStockLeft] = useState(med.stockLeft);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name || !time) return;
        onSave(med.id, {
            name,
            time,
            frequency: parseInt(frequency),
            stockLeft: parseInt(stockLeft)
        });
        onClose();
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="glass-panel" style={{
                padding: '2rem',
                width: '90%',
                maxWidth: '450px',
                animation: 'fadeIn 0.3s ease'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{t.edit_med}</h2>
                    <button onClick={onClose} style={{ background: 'transparent', padding: '0.5rem' }}>
                        <X size={24} color="var(--text-secondary)" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{t.name}</label>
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
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{t.time}</label>
                            <input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="input-field"
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{t.freq}</label>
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
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{t.stock_left}</label>
                            <input
                                type="number"
                                min="0"
                                value={stockLeft}
                                onChange={(e) => setStockLeft(e.target.value)}
                                className="input-field"
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                flex: 1,
                                padding: '12px',
                                borderRadius: '12px',
                                border: '2px solid #e2e8f0',
                                background: 'white',
                                color: 'var(--text-secondary)',
                                fontWeight: 'bold'
                            }}
                        >
                            {t.cancel}
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                        >
                            <Save size={20} />
                            {t.save}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
