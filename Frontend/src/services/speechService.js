// Speech-to-Text using Web Speech API
export const startSpeechRecognition = (onResult, onError, onEnd) => {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    onError('Speech recognition not supported');
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  let silenceTimer;
  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interimTranscript = '';
    
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }
    
    const fullTranscript = finalTranscript + interimTranscript;
    onResult(fullTranscript);
    
    // Reset silence timer on speech
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      recognition.stop();
    }, 1000);
  };

  recognition.onend = () => {
    clearTimeout(silenceTimer);
    onEnd(finalTranscript);
  };

  recognition.onerror = (event) => {
    clearTimeout(silenceTimer);
    onError(event.error);
  };

  // Start silence timer
  silenceTimer = setTimeout(() => {
    recognition.stop();
  }, 5000);

  recognition.start();
  return recognition;
};

// Language detection function
const detectLanguage = (text) => {
  // Hindi/Devanagari script detection
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
  // Default to English
  return 'en-US';
};

// Text-to-Speech using Web Speech API
export const speakText = (text, selectedLanguage = 'auto', onStart, onEnd) => {
  if (!('speechSynthesis' in window)) {
    console.error('Text-to-speech not supported');
    return null;
  }

  const language = selectedLanguage === 'auto' ? detectLanguage(text) : selectedLanguage;
  
  const speak = () => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = language;
    
    // Get available voices and set appropriate voice
    const voices = speechSynthesis.getVoices();
    console.log('Available voices:', voices.length);
    
    if (voices.length > 0) {
      const voice = voices.find(v => v.lang.startsWith(language.split('-')[0])) || voices[0];
      utterance.voice = voice;
      console.log('Using voice:', voice.name, 'for language:', language);
    }
    
    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;
    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      if (onEnd) onEnd();
    };
    
    console.log('Speaking with language:', language, 'text length:', text.length);
    speechSynthesis.speak(utterance);
    return utterance;
  };
  
  // If voices aren't loaded yet, wait for them
  if (speechSynthesis.getVoices().length === 0) {
    speechSynthesis.addEventListener('voiceschanged', speak, { once: true });
    // Fallback timeout
    setTimeout(speak, 1000);
  } else {
    return speak();
  }
};

// Stop speech
export const stopSpeech = () => {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
};