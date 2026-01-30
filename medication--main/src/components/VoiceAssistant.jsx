import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

export default function VoiceAssistant({ medications, t, language, onAddMedication, onDeleteMedication }) {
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

      // Set language based on prop
      const langMap = {
        en: 'en-US',
        ta: 'ta-IN',
        hi: 'hi-IN'
      };
      recognitionInstance.lang = langMap[language] || 'en-US';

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
  }, [medications, language]);

  const processCommand = (text) => {
    // 0. Clean punctuation and normalize spacing for better parsing
    const cleanTextRaw = text.toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();

    const lowerText = cleanTextRaw;

    // --- KEYWORD DICTIONARIES ---
    const keywords = {
      status: [
        'status', 'report', 'progress', 'summary', // English
        'நிலை', 'அறிக்கை', 'சொல்லு', 'என்ன', 'ஆச்சா', // Tamil Script
        'nilai', 'arikka', 'sollu', 'enna', 'aacha', 'evlo', // Tamil Romanized
        'स्थिति', 'रिपोर्ट', 'बताओ', 'क्या हुआ', 'सटेस', // Hindi Script
        'sthiti', 'report', 'batao', 'kya hua', 'kaise', 'status' // Hindi Romanized
      ],
      remaining: [
        'left', 'remaining', 'how many', 'pending', // English
        'எத்தனை', 'மீதி', 'பாக்கி', 'இருக்கா', 'இன்னும்', // Tamil Script
        'ethanai', 'meethi', 'baaki', 'irukka', 'innum', 'evlo', // Tamil Romanized
        'बाकी', 'बचा', 'कितना', 'रह', 'पेंडिंग', // Hindi Script
        'baaki', 'bacha', 'kitna', 'reh', 'pending' // Hindi Romanized
      ],
      check_taken: [
        'take', 'took', 'had', 'consumed', 'did i', 'done', // English
        'எடுத்தேனா', 'சாப்பிட்டேனா', 'போட்டேனா', 'குடித்தேனா', 'எடுத்துட்டேனா', 'போட்டாச்சா', 'எடுத்தாச்சா', 'சாப்பிட்டாச்சா', // Tamil Script
        'eduthena', 'sappitena', 'pottena', 'potaacha', 'kudithena', 'eduthutena', // Tamil Romanized
        'लिया', 'खाया', 'पी', 'ली', 'हो गया', // Hindi Script
        'liya', 'khaya', 'pi', 'lee', 'ho gaya' // Hindi Romanized
      ],
      time_query: [
        'time', 'when', 'schedule', 'scheduled', // English
        'நேரம்', 'எப்போது', 'எப்போ', 'மணி', // Tamil Script
        'neram', 'eppo', 'eppothu', 'mani', // Tamil Romanized
        'समय', 'कब', 'टाइम', 'बजे', // Hindi Script
        'samay', 'kab', 'time', 'baje' // Hindi Romanized
      ]
    };

    // Helper: Check if text contains any of the keywords
    const hasKeyword = (list) => list.some(word => lowerText.includes(word));

    // 1. Identify Medication (Priority: Explicit Name > Single Med Inference)
    // We check for the name first. If NOT found, but we recognize an 'Action Keyword' (taken/check),
    // and there is EXACTLY ONE medication in the list, we assume the user refers to that one.
    let foundMed = medications.find(m => lowerText.includes(m.name.toLowerCase()));

    if (!foundMed && medications.length === 1 && hasKeyword(keywords.check_taken)) {
      foundMed = medications[0];
    }

    // 2. Handle Specific Medication Query
    if (foundMed) {
      const count = foundMed.takenCount || 0;
      const freq = foundMed.frequency || 1;
      const rem = freq - count;
      const timeStr = foundMed.time; // e.g. "14:30"

      // Convert to 12-hour format for speech if possible, or just read it
      // Simple helper to format time for speech
      const formatTimeSpeech = (tStr) => {
        const [h, m] = tStr.split(':');
        const date = new Date();
        date.setHours(h);
        date.setMinutes(m);
        return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      };

      const readableTime = formatTimeSpeech(timeStr);
      const lastTakenRaw = foundMed.takenTime;
      const lastTaken = lastTakenRaw ? new Date(lastTakenRaw).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';

      if (hasKeyword(keywords.time_query)) {
        respond(t.time_response
          .replace('{name}', foundMed.name)
          .replace('{time}', readableTime)
          .replace('{count}', count)
          .replace('{remaining}', rem));
      } else if (foundMed.takenToday || count > 0) {
        respond(t.taken_status
          .replace('{name}', foundMed.name)
          .replace('{lastTaken}', lastTaken)
          .replace('{scheduled}', readableTime)
          .replace('{count}', count)
          .replace('{remaining}', rem));
      } else {
        respond(t.not_taken_yet.replace('{name}', foundMed.name));
      }
      return;
    }

    // --- NEW: VOICE ADD COMMAND (English, Tamil, Hindi) ---
    const isAddCommand =
      lowerText.startsWith('add') || lowerText.includes('add medicine') || lowerText.includes('new medicine') || // English
      lowerText.includes('சேர்த்து') || lowerText.includes('சேர்') || // Tamil (serthu, ser)
      lowerText.includes('jodo') || lowerText.includes('add karo') || lowerText.includes('जोड़ें') || lowerText.includes('जोडो'); // Hindi

    if (isAddCommand) {
      // Helper to convert words to numbers (Multilingual)
      const wordToNum = (str) => {
        const map = {
          'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
          'ondru': 1, 'irandu': 2, 'mundru': 3, 'naangu': 4, 'ainthu': 5, // Tamil Romanized
          'ஒன்று': 1, 'இரண்டு': 2, 'மூன்று': 3, 'நான்கு': 4, 'ஐந்து': 5, // Tamil Script
          'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5, // Hindi Romanized
          'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5 // Hindi Script
        };
        return map[str] || parseInt(str) || null;
      };

      // 1. Clean up "Add" triggers to isolate the content
      let cleanText = lowerText
        .replace(/^(add|new|medicine|medication|புதிய|மருந்தை|சேர்க்கவும்|சேர்க்க|சேர்த்து|விடு|dava|add karo|karo|jodo|जोड़ें|जोडो)\s+/g, '')
        .replace(/(add|new|medicine|medication|புதிய|மருந்தை|சேர்க்கவும்|சேர்க்க|சேர்த்து|விடு|dava|add karo|karo|jodo|जोड़ें|जोडो)$/g, '') // Suffix cleanup
        .trim();

      // 2. Extract Frequency
      let frequency = 1;
      const freqNumMatch = cleanText.match(/(\d+|one|two|three|four|five|ondru|irandu|mundru|naangu|ainthu|ek|do|teen|char|paanch|ஒன்று|இரண்டு|மூன்று|நான்கு|ஐந்து|एक|दो|तीन|चार|पांच)\s*(times?|murai|muraigal|baare|baar|முறை|முறைகள்|முறைக்கு|বার|बारें)/i);
      const freqWordMatch = cleanText.match(/(twice|thrice|once|orumurai|irumurai|ek baar|do baar|ஒருமுறை|இருமுறை)/i);

      if (freqNumMatch) {
        frequency = wordToNum(freqNumMatch[1]) || 1;
      } else if (freqWordMatch) {
        const word = freqWordMatch[0];
        if (['once', 'orumurai', 'ek baar', 'ஒருமுறை'].includes(word)) frequency = 1;
        else if (['twice', 'irumurai', 'do baar', 'இருமுறை'].includes(word)) frequency = 2;
        else if (['thrice'].includes(word)) frequency = 3;
      }

      // 3. Extract Duration (Days) or Explicit Stock (Pills)
      let days = 5;
      let explicitStock = null;
      const dayMatch = cleanText.match(/(\d+|one|two|three|four|five|ondru|irandu|mundru|naangu|ainthu|ek|do|teen|char|paanch|ஒன்று|இரண்டு|மூன்று|நான்கு|ஐந்து|एक|दो|तीन|चार|पांच)\s*(days?|naalai|naal|naatkal|din|dino|நாளைக்கு|நாள்|நாட்கள்|தினமும்|दिन|दिनों)/i);
      if (dayMatch) {
        days = wordToNum(dayMatch[1]) || 5;
      }
      const pillMatch = cleanText.match(/(\d+|one|two|three|four|five|ondru|irandu|mundru|naangu|ainthu|ek|do|teen|char|paanch|ஒன்று|இரண்டு|மூன்று|நான்கு|ஐந்து|एक|दो|तीन|चार|पांच)\s*(pills?|tablets?|maathirai|maathiraigal|goli|goliyan|மாத்திரை|மாத்திரைகள்|गोली|गोलियां)/i);
      if (pillMatch) {
        explicitStock = wordToNum(pillMatch[1]);
      }

      // 4. Extract Name
      // Comprehensive split pattern to catch numbers, frequency, duration, time, and common verbs in multiple languages
      const splitPattern = /(?:for|at|times|every|days|murai|muraigal|naalai|naal|naatkal|din|baare|baar|pills?|tablets?|maathirai|goli|முறை|முறைகள்|நாளைக்கு|நாள்|நாட்கள்|மதியம்|காலை|மாலை|இரவு|மணி|பகல்|baje|samay|subah|dophar|shaam|raat|serkka|serkkavum|serthu|joda|jodein|जोड़ें|जोडो|மதிய|சேர்க்கவும்|சேர்க்க|சேர்த்து|বার|மாத்திரை|கோலி|गोली|\d+|one|two|three|four|five|ondru|irandu|mundru|naangu|ainthu|ek|do|teen|char|paanch|ஒன்று|இரண்டு|மூன்று|நான்கு|ஐந்து|एक|दो|तीन|चार|पांच|மற்றும்|and|with|உடன்)/i;
      const nameParts = cleanText.split(splitPattern);

      let nameCandidate = nameParts.find(part => {
        const p = part.trim();
        // Ignore single characters, common particles, and verbs
        return p.length > 1 && !/^(add|serka|serkkavum|jodo|karo|சேர்க்கவும்|சேர்க்க|சேர்த்து|जोड़ें|जोडो|and|for|at|the|medicine|medication|day|days|naal|naalgal|murai|muraigal|pills|tablets|mathirai|goli|tablet|medicine|medication|dava|davein|lagaen|khao|khana|edu|edukkavum|unnavum|podu|podavum)$/i.test(p);
      }) || "Medicine";

      let name = nameCandidate.trim().replace(/(?:medication|medicine|tablet|mathirai|goli|டேப்லெட்|மாத்திரை|dava|दवा|சேர்க்கவும்|சேர்க்க|சேர்த்து|எடுக்கவும்|உண்ணவும்|add|joda|khao|lagaen|edu|podu)$/i, '').trim();

      // 5. Extract Time
      let time = "09:00";
      const timeMatch = lowerText.match(/(?:at|manikku|baje|மணிக்கு|बजे)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i) ||
        lowerText.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:at|manikku|baje|மணிக்கு|बजे)/i);

      if (timeMatch) {
        let hour = parseInt(timeMatch[1]);
        const minute = timeMatch[2] || "00";
        const meridiem = timeMatch[3];
        if (meridiem === 'pm' && hour < 12) hour += 12;
        if (meridiem === 'am' && hour === 12) hour = 0;
        time = `${hour.toString().padStart(2, '0')}:${minute}`;
      }

      if (onAddMedication && name.length > 0) {
        const finalStock = explicitStock || (frequency * days);
        onAddMedication({
          name: name.charAt(0).toUpperCase() + name.slice(1),
          time,
          frequency,
          initialStock: finalStock
        });

        const reply = {
          en: `Added ${name}. Schedule: ${time}, ${frequency}x/day. Total Stock: ${finalStock} pills.`,
          ta: `${name} சேர்க்கப்பட்டது. நேரம்: ${time}, தினமும் ${frequency} முறை. மொத்தம்: ${finalStock} மாத்திரைகள்.`,
          hi: `${name} जोड़ा गया। समय: ${time}, दिन में ${frequency} बार। कुल: ${finalStock} गोलियां।`
        };
        respond(reply[language] || reply.en);
      } else {
        respond(t.voice_error);
      }
      return;
    }

    // --- VOICE DELETE COMMAND ---
    if (lowerText.startsWith('delete') || lowerText.startsWith('remove')) {
      const nameMatch = lowerText.match(/(?:delete|remove)\s+([a-z0-9\s]+)/i);
      if (nameMatch) {
        const medName = nameMatch[1].trim();
        const medToDelete = medications.find(m => m.name.toLowerCase() === medName.toLowerCase());

        if (medToDelete) {
          if (onDeleteMedication) {
            onDeleteMedication(medToDelete.id);
            respond(`Deleted ${medToDelete.name}.`);
          }
        } else {
          respond(`I couldn't find a medication named ${medName}.`);
        }
      }
      return;
    }

    // 3. General "Status" or "Report"
    if (hasKeyword(keywords.status)) {
      if (medications.length === 0) {
        respond(t.no_meds);
        return;
      }
      const takenCount = medications.filter(m => m.takenToday).length;
      const total = medications.length;

      let reply = t.status_response
        .replace('{took}', takenCount)
        .replace('{total}', total);
      respond(reply);
      return;
    }

    // 4. General "Left", "Remaining"
    if (hasKeyword(keywords.remaining)) {
      if (medications.length === 0) {
        respond(t.no_meds);
        return;
      }
      const remaining = medications.filter(m => !m.takenToday);

      if (remaining.length === 0) {
        respond(t.all_done);
      } else {
        const names = remaining.map(m => m.name).join(', ');
        let reply = t.remaining_response
          .replace('{remaining}', remaining.length)
          .replace('{list}', names);
        respond(reply);
      }
      return;
    }

    // 5. Fallback
    respond(t.voice_error);
  };

  const respond = (text) => {
    setResponse(text);
    const utterance = new SpeechSynthesisUtterance(text);

    // Set voice language
    const langMap = {
      en: 'en-US',
      ta: 'ta-IN',
      hi: 'hi-IN'
    };
    utterance.lang = langMap[language] || 'en-US';

    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (!recognition) {
      alert(t.voice_not_supported);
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
        {isListening ? t.voice_listening : (transcript ? `"${transcript}"` : t.voice_hint)}
      </p>

      {response && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: 'rgba(22, 163, 74, 0.1)',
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
