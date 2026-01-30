import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

export default function VoiceAssistant({ medications }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.lang = 'en-US';
      recognitionInstance.interimResults = false;

      recognitionInstance.onstart = () => setIsListening(true);
      recognitionInstance.onend = () => setIsListening(false);
      
      recognitionInstance.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        processCommand(text);
      };

      setRecognition(recognitionInstance);
    }
  }, [medications]); // Re-init if meds change? Actually checking meds inside processCommand is better.

  const processCommand = (text) => {
    const lowerText = text.toLowerCase();
    
    // Logic: Look for medication names in string
    const foundMed = medications.find(m => lowerText.includes(m.name.toLowerCase()));
    
    if (lowerText.includes('take') || lowerText.includes('took')) {
       if (foundMed) {
         if (foundMed.takenToday) {
           respond(`Yes, you took ${foundMed.name} at ${formatTimeRecorded(foundMed.takenTime) || 'earlier'}.`);
         } else {
           respond(`No, you haven't taken ${foundMed.name} yet.`);
         }
       } else {
         respond("I'm not sure which medication you mean.");
       }
    } else {
      respond("I didn't catch that. Ask 'Did I take [medication]?'");
    }
  };

  const formatTimeRecorded = (isoString) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const respond = (text) => {
    setResponse(text);
    // Optional: Text-to-Speech
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (!recognition) {
      alert("Voice recognition not supported in this browser.");
      return;
    }
    if (isListening) {
      recognition.stop();
    } else {
      setResponse('');
      setTranscript('');
      recognition.start();
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '2rem', textAlign: 'center' }}>
      <button
        onClick={toggleListening}
        className="btn-primary"
        style={{
          borderRadius: '50%',
          width: '80px',
          height: '80px',
          background: isListening ? 'var(--danger-color)' : 'var(--accent-color)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          margin: '0 auto',
          boxShadow: isListening ? '0 0 20px var(--danger-color)' : '0 4px 10px rgba(0,0,0,0.3)'
        }}
      >
        {isListening ? <MicOff size={32} /> : <Mic size={32} />}
      </button>
      
      <p style={{ marginTop: '1rem', fontStyle: 'italic', color: 'var(--text-secondary)', minHeight: '1.5rem' }}>
        {isListening ? 'Listening...' : (transcript ? `"${transcript}"` : 'Tap mic to ask: "Did I take...?"')}
      </p>

      {response && (
        <div style={{ 
          marginTop: '1rem', 
          padding: '1rem', 
          background: 'rgba(59, 130, 246, 0.1)', 
          borderRadius: '12px',
          border: '1px solid var(--accent-color)',
          color: 'var(--text-primary)',
          fontSize: '1.2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          justifyContent: 'center'
        }}>
          <Volume2 size={24} />
          {response}
        </div>
      )}
    </div>
  );
}
