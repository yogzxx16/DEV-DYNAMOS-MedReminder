import React, { useState, useEffect } from 'react';
import MedicationCard from './components/MedicationCard';
import VoiceAssistant from './components/VoiceAssistant';
import AddMedication from './components/AddMedication';
import InventoryDashboard from './components/InventoryDashboard';
import HealthDashboard from './components/HealthDashboard';
import { Bell, Activity } from 'lucide-react';
import { translations } from './utils/translations';

function App() {
  const [medications, setMedications] = useState(() => {
    const saved = localStorage.getItem('medremind_meds');
    if (saved) {
      const parsed = JSON.parse(saved);
      const today = new Date().toDateString();
      return parsed.map(med => {
        if (med.takenTime && new Date(med.takenTime).toDateString() !== today) {
          // Reset daily counters
          return {
            ...med,
            takenToday: false,
            takenTime: null,
            takenCount: 0,
            takenPhotos: []
          };
        }
        return {
          ...med,
          takenPhotos: med.takenPhotos || (med.takenPhoto ? [med.takenPhoto] : [])
        };
      });
    }
    return [];
  });

  const [permission, setPermission] = useState('default');
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('medremind_lang') || 'en';
  });
  const t = translations[language];

  // Request Notification Permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission().then(perm => setPermission(perm));
    }
  }, []);

  // Save to localStorage whenever meds change
  useEffect(() => {
    localStorage.setItem('medremind_meds', JSON.stringify(medications));
  }, [medications]);

  // Save language preference
  useEffect(() => {
    localStorage.setItem('medremind_lang', language);
  }, [language]);

  const sendNotification = (med, type = 'reminder') => {
    if (permission === 'granted') {
      let title = '';
      let body = '';

      if (type === 'refill') {
        title = t.stock_empty.replace('{name}', med.name);
        body = t.refill_remind.replace('{name}', med.name);
      } else if (type === 'low_stock') {
        title = t.stock_low.replace('{name}', med.name);
        body = t.refill_remind.replace('{name}', med.name);
      } else {
        title = `${t.time} to take ${med.name}`;
        body = `It's ${med.time}. Open MedRemind.`;
      }

      const notif = new Notification(title, {
        body: body,
        icon: '/vite.svg'
      });
      notif.onclick = () => window.focus();
    }
  };

  // Check for reminders every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');
      const currentTimeString = `${currentHours}:${currentMinutes}`;

      medications.forEach(med => {
        // 1. Reminder Notification
        if (med.time === currentTimeString && !med.takenToday) {
          sendNotification(med);
        }

        // 2. Stock Notification (Check once an hour or on change - but here we check every minute if empty)
        // To avoid spamming, we could add a lastNotified stock flag, but for now simple:
        if (med.stockLeft === 0 && !med.refillNotified) {
          sendNotification(med, 'refill');
          setMedications(prev => prev.map(m => m.id === med.id ? { ...m, refillNotified: true } : m));
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [medications, language]);

  const addMedication = ({ name, time, frequency, initialStock }) => {
    const newMed = {
      id: Date.now(),
      name,
      time,
      frequency: parseInt(frequency) || 1,
      takenCount: 0,
      takenToday: false,
      takenTime: null,
      takenPhotos: [],
      // Inventory Management
      totalStock: initialStock || (parseInt(frequency) * 5),
      stockLeft: initialStock || (parseInt(frequency) * 5),
      refillNotified: false,
      refillOrdered: false,
    };
    setMedications(prev => [...prev, newMed]);
  };

  const markTaken = (id, evidencePhoto = null) => {
    setMedications(prev => prev.map(med => {
      if (med.id === id) {
        const newCount = (med.takenCount || 0) + 1;
        const isFullyTaken = newCount >= (med.frequency || 1);
        const newStock = (med.stockLeft || 0) > 0 ? (med.stockLeft - 1) : 0;
        const newPhotos = [...(med.takenPhotos || [])];
        if (evidencePhoto) newPhotos.push(evidencePhoto);

        return {
          ...med,
          takenCount: newCount,
          takenToday: isFullyTaken,
          takenTime: new Date().toISOString(),
          takenPhotos: newPhotos,
          stockLeft: newStock,
          refillOrdered: false
        };
      }
      return med;
    }));
  };

  const deleteMedication = (id) => {
    setMedications(prev => prev.filter(med => med.id !== id));
  };

  const updateMedication = (id, updatedFields) => {
    setMedications(prev => prev.map(med => {
      if (med.id === id) {
        return { ...med, ...updatedFields };
      }
      return med;
    }));
  };

  const orderMedication = (id) => {
    setMedications(prev => prev.map(med => {
      if (med.id === id) {
        const refillAmount = (med.frequency || 1) * 5; // Refill 5 days worth
        return {
          ...med,
          stockLeft: (med.stockLeft || 0) + refillAmount,
          totalStock: (med.totalStock || 0) + refillAmount,
          refillNotified: false,
          refillOrdered: true // Mark as ordered
        };
      }
      return med;
    }));
  };

  const sortedMedications = [...medications].sort((a, b) => {
    if (a.takenToday === b.takenToday) {
      return a.time.localeCompare(b.time);
    }
    return a.takenToday ? 1 : -1;
  });

  return (
    <div className="app-container">
      <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Jumping Logo Animation */}
          <div className="jumping-logo">
            <Activity size={32} color="var(--accent-color)" />
          </div>
          <div>
            <h1 style={{ color: 'var(--text-primary)' }}>{t.title}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{t.subtitle}</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="glass-panel"
            style={{
              padding: '0.5rem',
              color: 'var(--text-primary)',
              border: '1px solid var(--accent-color)',
              borderRadius: '8px'
            }}
          >
            <option value="en">English</option>
            <option value="ta">தமிழ்</option>
            <option value="hi">हिन्दी</option>
          </select>

          <button
            className="glass-panel"
            style={{ padding: '0.5rem', borderRadius: '50%', cursor: 'pointer' }}
            onClick={() => {
              if ('Notification' in window && permission !== 'granted') {
                Notification.requestPermission().then(perm => setPermission(perm));
              }
            }}
          >
            <Bell size={24} color={permission === 'granted' ? 'var(--accent-color)' : 'var(--text-secondary)'} />
          </button>
        </div>
      </header>

      <main>
        <AddMedication onAdd={addMedication} t={t} />

        <div className="medication-list">
          {sortedMedications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p>{language === 'en' ? "No medications added yet." : "மருந்துகள் எதுவும் சேர்க்கப்படவில்லை."}</p>
            </div>
          ) : (
            sortedMedications.map(med => (
              <MedicationCard key={med.id} med={med} onTake={markTaken} onDelete={deleteMedication} onEdit={updateMedication} t={t} language={language} />
            ))
          )}
        </div>

        <InventoryDashboard medications={medications} onOrder={orderMedication} language={language} />

        <HealthDashboard t={t} language={language} />

        <VoiceAssistant
          medications={medications}
          t={t}
          language={language}
          onAddMedication={addMedication}
          onDeleteMedication={deleteMedication}
        />
      </main>
    </div>
  );
}

export default App;
