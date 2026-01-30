import React, { useState, useEffect } from 'react';
import MedicationCard from './components/MedicationCard';
import VoiceAssistant from './components/VoiceAssistant';
import AddMedication from './components/AddMedication';
import { Bell } from 'lucide-react';

function App() {
  const [medications, setMedications] = useState([]);
  const [permission, setPermission] = useState('default');

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('medremind_meds');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Reset taken status if not today
      const today = new Date().toDateString();
      const updated = parsed.map(med => {
        if (med.takenTime && new Date(med.takenTime).toDateString() !== today) {
          return { ...med, takenToday: false, takenTime: null };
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
      const currentTimeString = `${currentHours}:${currentMinutes}`; // "09:00"

      medications.forEach(med => {
        if (med.time === currentTimeString && !med.takenToday) {
          sendNotification(med);
        }
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [medications]);

  const sendNotification = (med) => {
    if (permission === 'granted') {
      const notif = new Notification(`Time to take ${med.name}`, {
        body: `It's ${med.time}. Open MedRemind to mark as taken.`,
        icon: '/vite.svg' // Default icon
      });
      notif.onclick = () => window.focus();
    }
  };

  const addMedication = ({ name, time }) => {
    const newMed = {
      id: Date.now(),
      name,
      time,
      takenToday: false,
      takenTime: null
    };
    setMedications(prev => [...prev, newMed]);
  };

  const markTaken = (id) => {
    setMedications(prev => prev.map(med => {
      if (med.id === id) {
        return {
          ...med,
          takenToday: true,
          takenTime: new Date().toISOString()
        };
      }
      return med;
    }));
  };

  // Sort meds: Not taken first, then by time
  const sortedMedications = [...medications].sort((a, b) => {
    if (a.takenToday === b.takenToday) {
      return a.time.localeCompare(b.time);
    }
    return a.takenToday ? 1 : -1;
  });

  return (
    <div className="app-container">
       <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
         <div>
           <h1 style={{ background: 'linear-gradient(to right, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>MedRemind</h1>
           <p style={{ color: 'var(--text-secondary)' }}>Your daily health companion</p>
         </div>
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
       </header>

       <main>
         <AddMedication onAdd={addMedication} />

         <div className="medication-list">
           {sortedMedications.length === 0 ? (
             <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
               <p>No medications added yet.</p>
             </div>
           ) : (
             sortedMedications.map(med => (
               <MedicationCard key={med.id} med={med} onTake={markTaken} />
             ))
           )}
         </div>

         <VoiceAssistant medications={medications} />
       </main>
    </div>
  );
}

export default App;
