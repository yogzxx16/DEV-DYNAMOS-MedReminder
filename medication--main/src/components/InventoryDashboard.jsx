import React, { useState } from 'react';
import { Package, ShoppingCart, RefreshCw, CheckCircle } from 'lucide-react';

export default function InventoryDashboard({ medications, onOrder, language }) {
    const [showOrderModal, setShowOrderModal] = useState(null);

    // Translations for this component
    const t = {
        en: {
            title: "Medication Inventory",
            subtitle: "Track your stock and reorder when low",
            stock: "Stock Left",
            days_left: "Days Supply",
            status: "Status",
            order: "Order Refill",
            low_stock: "Low Stock",
            good: "Good",
            pill: "pills",
            confirm_title: "Confirm Order",
            confirm_msg: "Order a refill pack for",
            confirm_action: "Place Order",
            cancel: "Cancel"
        },
        ta: {
            title: "மருந்து இருப்பு",
            subtitle: "உங்கள் இருப்பைக் கண்காணித்து மறுவரிசைப்படுத்தவும்",
            stock: "மீதமுள்ள இருப்பு",
            days_left: "நாட்கள் இருப்பு",
            status: "நிலை",
            order: "ஆர்டர் செய்யவும்",
            low_stock: "குறைந்த இருப்பு",
            good: "நன்று",
            pill: "மாத்திரைகள்",
            confirm_title: "ஆர்டரை உறுதிப்படுத்தவும்",
            confirm_msg: "இதற்கான மறுநிரப்பு தொகுப்பை ஆர்டர் செய்யவும்",
            confirm_action: "ஆர்டர் இடுங்கள்",
            cancel: "ரத்து செய்"
        },
        hi: {
            title: "दवा सूची",
            subtitle: "अपने स्टॉक को ट्रैक करें और कम होने पर पुनः ऑर्डर करें",
            stock: "स्टॉक बचा है",
            days_left: "दिन शेष",
            status: "स्थिति",
            order: "पुनः ऑर्डर करें",
            low_stock: "कम स्टॉक",
            good: "अच्छा",
            pill: "गोलियाँ",
            confirm_title: "ऑर्डर की पुष्टि करें",
            confirm_msg: "इसके लिए रिफिल पैक ऑर्डर करें",
            confirm_action: "ऑर्डर दें",
            cancel: "रद्द करें"
        }
    }[language || 'en'];

    if (!medications || medications.length === 0) return null;

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <Package size={24} color="var(--accent-color)" />
                <div>
                    <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>{t.title}</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t.subtitle}</p>
                </div>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
                {medications.map(med => {
                    const dailyUsage = med.frequency || 1;
                    const daysLeft = Math.floor((med.stockLeft || 0) / dailyUsage);
                    const isLow = daysLeft <= 3; // Low stock threshold

                    return (
                        <div key={med.id} style={{
                            padding: '1rem',
                            borderRadius: '12px',
                            background: 'var(--bg-secondary)',
                            borderLeft: `4px solid ${isLow ? 'var(--danger-color)' : 'var(--success-color)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <div>
                                <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{med.name}</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    <span>📦 {med.stockLeft || 0} {t.pill}</span>
                                    <span>📅 ~{daysLeft} {t.days_left}</span>
                                </div>
                            </div>

                            {!med.refillOrdered ? (
                                <button
                                    onClick={() => setShowOrderModal(med)}
                                    style={{
                                        background: isLow ? 'var(--danger-color)' : 'var(--accent-color)',
                                        color: 'white',
                                        border: 'none',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        fontWeight: 600
                                    }}
                                >
                                    <ShoppingCart size={16} />
                                    {t.order}
                                </button>
                            ) : (
                                <div style={{
                                    color: 'var(--success-color)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontWeight: 600,
                                    fontSize: '0.9rem'
                                }}>
                                    <CheckCircleIcon />
                                    {t.good}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {showOrderModal && (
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
                    zIndex: 1000
                }}>
                    <div className="glass-panel" style={{ padding: '2rem', width: '90%', maxWidth: '400px', textAlign: 'center' }}>
                        <ShoppingCart size={48} color="var(--accent-color)" style={{ margin: '0 auto 1rem' }} />
                        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{t.confirm_title}</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                            {t.confirm_msg} <strong>{showOrderModal.name}</strong>?
                        </p>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button
                                onClick={() => setShowOrderModal(null)}
                                style={{
                                    padding: '0.8rem 1.5rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--text-secondary)',
                                    background: 'transparent',
                                    color: 'var(--text-primary)',
                                    cursor: 'pointer'
                                }}
                            >
                                {t.cancel}
                            </button>
                            <button
                                onClick={() => {
                                    onOrder(showOrderModal.id);
                                    setShowOrderModal(null);
                                }}
                                className="btn-primary"
                                style={{
                                    padding: '0.8rem 1.5rem',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                }}
                            >
                                <RefreshCw size={18} />
                                {t.confirm_action}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Simple Icon Component for internal use
const CheckCircleIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);
