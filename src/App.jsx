import React, { useState, useEffect } from 'react';
import MedicationCard from './components/MedicationCard';
import VoiceAssistant from './components/VoiceAssistant';
import AddMedication from './components/AddMedication';
import InventoryDashboard from './components/InventoryDashboard';
import HealthDashboard from './components/HealthDashboard';
import { Bell, Activity } from 'lucide-react';
import { translations } from './utils/translations';

function App() {
  const [medications, setMedications] = useState([]);
  const [permission, setPermission] = useState('default');
  const [language, setLanguage] = useState('en'); // 'en', 'ta', 'hi'
  const t = translations[language];

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('medremind_meds');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Reset taken status if not today
      const today = new Date().toDateString();
      const updated = parsed.map(med => {
        if (med.takenTime && new Date(med.takenTime).toDateString() !== today) {
          // Reset daily counters
          return {
            ...med,
            takenToday: false,
            takenTime: null,
            takenCount: 0,
            takenPhoto: null
          };
        }
        return med;
      });
      setMedications(updated);
    }

    // Request Notification Permission
    if ('Notification' in window) {
      Notification.requestPermission().then(perm => setPermission(perm));
    }
  }, []);

  // Save to localStorage whenever meds change
  useEffect(() => {
    localStorage.setItem('medremind_meds', JSON.stringify(medications));
  }, [medications]);

  // Check for reminders every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');
      const currentTimeString = `${currentHours}:${currentMinutes}`;

      medications.forEach(med => {
        // Simple logic: Remind if not fully taken for the day
        if (med.time === currentTimeString && !med.takenToday) {
          sendNotification(med);
        }
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [medications, language]);

  const sendNotification = (med) => {
    if (permission === 'granted') {
      const notif = new Notification(`${t.time} to take ${med.name}`, {
        body: `It's ${med.time}. Open MedRemind.`,
        icon: '/vite.svg'
      });
      notif.onclick = () => window.focus();
    }
  };

  const addMedication = ({ name, time, frequency, initialStock }) => {
    const newMed = {
      id: Date.now(),
      name,
      time,
      frequency: parseInt(frequency) || 1,
      takenCount: 0,
      takenToday: false,
      takenTime: null,
      takenPhoto: null,
      // Inventory Management
      totalStock: initialStock || (parseInt(frequency) * 5), // Default to 5 days supply if not specified
      stockLeft: initialStock || (parseInt(frequency) * 5),
    };
    setMedications(prev => [...prev, newMed]);
  };

  const markTaken = (id, evidencePhoto = null) => {
    setMedications(prev => prev.map(med => {
      if (med.id === id) {
        const newCount = (med.takenCount || 0) + 1;
        const isFullyTaken = newCount >= (med.frequency || 1);
        const newStock = (med.stockLeft || 0) > 0 ? (med.stockLeft - 1) : 0;

        return {
          ...med,
          takenCount: newCount,
          takenToday: isFullyTaken, // Only true if reached frequency
          takenTime: new Date().toISOString(),
          takenPhoto: evidencePhoto || med.takenPhoto, // Keep old photo if verified earlier, or update
          stockLeft: newStock
        };
      }
      return med;
    }));
  };

  const deleteMedication = (id) => {
    setMedications(prev => prev.filter(med => med.id !== id));
  };

  const orderMedication = (id) => {
    setMedications(prev => prev.map(med => {
      if (med.id === id) {
        const refillAmount = (med.frequency || 1) * 5; // Refill 5 days worth
        return {
          ...med,
          stockLeft: (med.stockLeft || 0) + refillAmount,
          totalStock: (med.totalStock || 0) + refillAmount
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
              <MedicationCard key={med.id} med={med} onTake={markTaken} onDelete={deleteMedication} t={t} />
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
