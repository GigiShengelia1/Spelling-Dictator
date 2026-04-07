/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  BookOpen, 
  History, 
  Star, 
  Settings, 
  Play, 
  RotateCcw, 
  Volume2, 
  CheckCircle2, 
  XCircle, 
  Trash2,
  Trophy,
  Flame,
  Moon,
  Sun,
  Keyboard,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Target,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { cn } from '@/src/lib/utils';

// --- Types ---

interface SessionHistory {
  id: string;
  date: string;
  passage: string;
  correct: number;
  wrong: number;
  total: number;
  xp: number;
  accuracy: number;
}

interface FailedWord {
  word: string;
  count: number;
  lastFailed: string;
}

// --- Constants ---

const LEVEL_XP_BASE = 500;
const LEVEL_XP_INCREMENT = 150;

const LEVEL_NAMES = [
  "Beginner", "Spell Seeker", "Word Warrior", "Grammar Guardian",
  "Spelling Champion", "Lexicon Legend", "Master Scribe", "Ultimate Speller"
];

// --- Components ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'practice' | 'history' | 'review' | 'stats' | 'achievements'>('practice');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });
  const [hardcoreMode, setHardcoreMode] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">✏️</span>
            <h1 className="font-bold text-xl tracking-tight">Spelling Dictator</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/30">
              <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Pro</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400">Hardcore</span>
              <button
                onClick={() => setHardcoreMode(!hardcoreMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  hardcoreMode ? 'bg-red-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    hardcoreMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-500" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 pb-32">
        <AnimatePresence mode="wait">
          {activeTab === 'practice' && <PracticeTab key="practice" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} hardcoreMode={hardcoreMode} />}
          {activeTab === 'history' && <HistoryTab key="history" />}
          {activeTab === 'review' && <ReviewTab onStartReview={() => {
            localStorage.setItem('startReviewMode', 'true');
            setActiveTab('practice');
          }} />}
          {activeTab === 'stats' && <StatsTab key="stats" />}
          {activeTab === 'achievements' && <AchievementsTab key="achievements" />}
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pb-safe">
        <div className="max-w-lg mx-auto flex justify-around p-2">
          <NavButton 
            active={activeTab === 'practice'} 
            onClick={() => setActiveTab('practice')}
            icon={<BookOpen className="w-5 h-5" />}
            label="Practice"
          />
          <NavButton 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')}
            icon={<BarChart3 className="w-5 h-5" />}
            label="Stats"
          />
          <NavButton 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')}
            icon={<History className="w-5 h-5" />}
            label="History"
          />
          <NavButton 
            active={activeTab === 'review'} 
            onClick={() => setActiveTab('review')}
            icon={<Star className="w-5 h-5" />}
            label="Review"
          />
          <NavButton 
            active={activeTab === 'achievements'} 
            onClick={() => setActiveTab('achievements')}
            icon={<Trophy className="w-5 h-5" />}
            label="Achievements"
          />
        </div>
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 min-w-[80px]",
        active ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
      )}
    >
      {icon}
      <span className="text-xs font-medium">{label}</span>
      {active && <motion.div layoutId="nav-indicator" className="w-1 h-1 rounded-full bg-current mt-0.5" />}
    </button>
  );
}

// --- Practice Tab ---

function PracticeTab({ isDarkMode, setIsDarkMode, hardcoreMode }: { isDarkMode: boolean, setIsDarkMode: (v: boolean) => void, hardcoreMode: boolean, key?: string }) {
  const [text, setText] = useState(() => localStorage.getItem('practiceText') || "The quick brown fox jumps over the lazy dog. Spelling practice builds confidence and listening skills.");
  const [isDictating, setIsDictating] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [feedback, setFeedback] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0, total: 0, xp: 0 });
  const [isComplete, setIsComplete] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Settings
  const [speakingRate, setSpeakingRate] = useState(0.9);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [keyboardShortcutsEnabled, setKeyboardShortcutsEnabled] = useState(true);
  const [repeatKey, setRepeatKey] = useState(() => localStorage.getItem('repeatKey') || 'ArrowUp');
  const [skipKey, setSkipKey] = useState(() => localStorage.getItem('skipKey') || 'ArrowDown');
  const [favoriteKey, setFavoriteKey] = useState(() => localStorage.getItem('favoriteKey') || 'F2');
  const [settingKey, setSettingKey] = useState<'repeat' | 'skip' | 'favorite' | null>(null);
  const [delayN, setDelayN] = useState(0.1); // n * letters
  const [baseDelay, setBaseDelay] = useState(1.5); // some delay time
  const [autoRemoveFromReview, setAutoRemoveFromReview] = useState(() => localStorage.getItem('autoRemoveFromReview') === 'true');
  const [isReviewMode, setIsReviewMode] = useState(false);

  const [words, setWords] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('favorites') || '[]'));
  const currentWord = words[currentIndex] || '';
  const isCurrentFavorite = currentWord ? favorites.includes(currentWord.toLowerCase()) : false;
  const autoCheckTimer = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Progress State
  const [totalXP, setTotalXP] = useState(() => Number(localStorage.getItem('totalXP') || 0));
  const [streak, setStreak] = useState(() => Number(localStorage.getItem('streak') || 0));

  const calculateLevel = (xp: number) => {
    let level = 1;
    let required = LEVEL_XP_BASE;
    let currentXP = xp;
    while (currentXP >= required) {
      currentXP -= required;
      level++;
      required += LEVEL_XP_INCREMENT;
    }
    return { level, xpInLevel: currentXP, requiredForNext: required };
  };

  const { level, xpInLevel, requiredForNext } = calculateLevel(totalXP);

  const selectDefaultVoice = (availableVoices: SpeechSynthesisVoice[]) => {
    const englishVoices = availableVoices.filter(v => /^en\b/.test(v.lang));
    const femaleVoice = englishVoices.find(v => /female|zira|susan|emma|alloy|lena/i.test(v.name));
    if (femaleVoice) {
      return femaleVoice;
    }
    if (englishVoices.length > 0) {
      return englishVoices[0];
    }
    return availableVoices[0] || null;
  };

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        setSelectedVoice(selectDefaultVoice(availableVoices));
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoice]);

  const speak = useCallback((word: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.rate = speakingRate;
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    window.speechSynthesis.speak(utterance);
  }, [speakingRate, selectedVoice]);

  // Sound effects for correct/incorrect answers
  const playCorrectSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
      // Fallback: no sound if Web Audio API not supported
    }
  }, []);

  const playIncorrectSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      // Fallback: no sound if Web Audio API not supported
    }
  }, []);

  const toggleFavoriteWord = useCallback((word: string) => {
    const normalized = word.trim().toLowerCase();
    setFavorites(prev => prev.includes(normalized) ? prev.filter(w => w !== normalized) : [...prev, normalized]);
  }, []);

  const removeFromFailedWords = (word: string) => {
    const failed = JSON.parse(localStorage.getItem('failedWords') || '[]') as FailedWord[];
    const filtered = failed.filter(f => f.word.toLowerCase() !== word.toLowerCase());
    localStorage.setItem('failedWords', JSON.stringify(filtered));
  };

  useEffect(() => {
    if (!keyboardShortcutsEnabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (settingKey) {
        // Setting a new key binding
        e.preventDefault();
        if (settingKey === 'repeat') {
          setRepeatKey(e.key);
          localStorage.setItem('repeatKey', e.key);
        } else if (settingKey === 'skip') {
          setSkipKey(e.key);
          localStorage.setItem('skipKey', e.key);
        } else if (settingKey === 'favorite') {
          setFavoriteKey(e.key);
          localStorage.setItem('favoriteKey', e.key);
        }
        setSettingKey(null);
        return;
      }

      // Only handle shortcuts during dictation
      if (!isDictating) return;

      if (e.key === favoriteKey) {
        e.preventDefault();
        const current = words[currentIndex];
        if (current) {
          const wasFavorite = favorites.includes(current.toLowerCase());
          toggleFavoriteWord(current);
          setFeedback({ text: wasFavorite ? `⭐ Removed ${current} from favorites` : `⭐ Added ${current} to favorites`, type: 'info' });
        }
        return;
      }

      if (e.key === skipKey) {
        e.preventDefault();
        const skippedWord = words[currentIndex];
        if (skippedWord) {
          playIncorrectSound();
          saveFailedWord(skippedWord);
          setSessionStats(prev => ({ ...prev, wrong: prev.wrong + 1 }));
          setFeedback({ text: `❌ Skipped: ${skippedWord}`, type: 'error' });
        }
        if (currentIndex < words.length - 1) {
          const nextIdx = currentIndex + 1;
          setCurrentIndex(nextIdx);
          setUserInput("");
          setFeedback(null);
          speak(words[nextIdx]);
        } else {
          finishSession();
        }
        return;
      }

      if (hardcoreMode && e.key !== repeatKey) return;

      if (e.target instanceof HTMLInputElement && e.key !== repeatKey && e.key !== favoriteKey && e.key !== skipKey) return; // Don't trigger other shortcuts if typing in input

      if (e.key === repeatKey) {
        e.preventDefault();
        speak(words[currentIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keyboardShortcutsEnabled, hardcoreMode, settingKey, repeatKey, skipKey, favoriteKey, favorites, speak, words, currentIndex, isDictating, toggleFavoriteWord, isReviewMode, autoRemoveFromReview, removeFromFailedWords]);

  // Save text to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('practiceText', text);
  }, [text]);

  useEffect(() => {
    localStorage.setItem('favoriteKey', favoriteKey);
  }, [favoriteKey]);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('autoRemoveFromReview', String(autoRemoveFromReview));
  }, [autoRemoveFromReview]);

  // Check for review mode on mount
  useEffect(() => {
    const shouldStartReview = localStorage.getItem('startReviewMode') === 'true';
    if (shouldStartReview) {
      localStorage.removeItem('startReviewMode');
      startPractice(true);
    }
  }, []); // Empty dependency array so it only runs once on mount

  const startPractice = (failedOnly = false) => {
    let wordList: string[] = [];
    if (failedOnly) {
      const failed = JSON.parse(localStorage.getItem('failedWords') || '[]') as FailedWord[];
      wordList = failed.map(f => f.word);
    } else {
      wordList = text.trim().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => /^[a-zA-Z]+$/.test(w));
    }

    if (wordList.length === 0) return;

    setWords(wordList);
    setCurrentIndex(0);
    setIsDictating(true);
    setIsComplete(false);
    setUserInput("");
    setFeedback(null);
    setSessionStats({ correct: 0, wrong: 0, total: wordList.length, xp: 0 });
    setIsReviewMode(failedOnly);
    
    speak(wordList[0]);
  };

  const checkWord = useCallback((input: string, target: string) => {
    const isCorrect = input.trim().toLowerCase() === target.toLowerCase();
    
    if (isCorrect) {
      setFeedback({ text: `✅ Correct!`, type: 'success' });
      playCorrectSound();
      setSessionStats(prev => ({ ...prev, correct: prev.correct + 1, xp: prev.xp + 10 }));
      setTotalXP(prev => {
        const newXP = prev + 10;
        localStorage.setItem('totalXP', String(newXP));
        return newXP;
      });
      
      if (isReviewMode && autoRemoveFromReview) {
        removeFromFailedWords(target);
      }
      
      // Rush to next word
      setTimeout(() => {
        if (currentIndex < words.length - 1) {
          const nextIdx = currentIndex + 1;
          setCurrentIndex(nextIdx);
          setUserInput("");
          setFeedback(null);
          speak(words[nextIdx]);
        } else {
          finishSession();
        }
      }, 300);
      return true;
    }
    setSessionStats(prev => ({ ...prev, wrong: prev.wrong + 1 }));
    return false;
  }, [currentIndex, words, speak]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setUserInput(val);

    if (autoCheckTimer.current) clearTimeout(autoCheckTimer.current);

    // 1) Auto check after every written word
    // If the word is written right rush to the next one
    const target = words[currentIndex];
    if (val.trim().toLowerCase() === target.toLowerCase()) {
      checkWord(val, target);
      return;
    }

    // Delay calculation: n * number_of_letters_in_the_word + some delay time
    const calculatedDelay = (delayN * target.length * 1000) + (baseDelay * 1000);

    autoCheckTimer.current = setTimeout(() => {
      // Auto check after delay
      if (val.trim().length > 0) {
        const isCorrect = checkWord(val, target);
        if (!isCorrect) {
          setFeedback({ text: `❌ Incorrect. The word was: ${target}`, type: 'error' });
          playIncorrectSound();
          saveFailedWord(target);
          
          // Move to next anyway after a brief pause
          setTimeout(() => {
            if (currentIndex < words.length - 1) {
              const nextIdx = currentIndex + 1;
              setCurrentIndex(nextIdx);
              setUserInput("");
              setFeedback(null);
              speak(words[nextIdx]);
            } else {
              finishSession();
            }
          }, 1500);
        }
      }
    }, calculatedDelay);
  };

  const saveFailedWord = (word: string) => {
    const failed = JSON.parse(localStorage.getItem('failedWords') || '[]') as FailedWord[];
    const existing = failed.find(f => f.word.toLowerCase() === word.toLowerCase());
    if (existing) {
      existing.count++;
      existing.lastFailed = new Date().toISOString();
    } else {
      failed.push({ word, count: 1, lastFailed: new Date().toISOString() });
    }
    localStorage.setItem('failedWords', JSON.stringify(failed));
  };

  const finishSession = () => {
    setIsDictating(false);
    setIsComplete(true);

    if (isReviewMode) {
      // Review mode: just show completion without validation
      return;
    }

    // Validate session requirements
    const validWords = words.filter(word => 
      word.length >= 2 && 
      /^[a-zA-Z]+$/.test(word) && 
      !/(.)\1{2,}/.test(word)
    ).length;
    const minWords = hardcoreMode ? 200 : 100;
    const isValidSession = validWords >= minWords;
    const hasRealWords = validWords === words.length;

    // Save to history only if requirements met
    if (isValidSession && hasRealWords) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      const history = JSON.parse(localStorage.getItem('sessionHistory') || '[]') as SessionHistory[];
      const newSession: SessionHistory = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        passage: text.length > 50 ? text.substring(0, 50) + "..." : text,
        correct: sessionStats.correct,
        wrong: sessionStats.wrong,
        total: sessionStats.total,
        xp: sessionStats.xp,
        accuracy: sessionStats.total > 0 ? Math.round((sessionStats.correct / sessionStats.total) * 100) : 0
      };
      history.unshift(newSession);
      localStorage.setItem('sessionHistory', JSON.stringify(history.slice(0, 50)));

      // Track hardcore completions
      if (hardcoreMode) {
        const hardcoreCompletions = Number(localStorage.getItem('hardcoreCompletions') || 0) + 1;
        localStorage.setItem('hardcoreCompletions', String(hardcoreCompletions));
      }

      // Update streak
      const lastDate = localStorage.getItem('lastPracticeDate');
      const today = new Date().toDateString();
      if (lastDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (lastDate === yesterday.toDateString()) {
          setStreak(prev => {
            const s = prev + 1;
            localStorage.setItem('streak', String(s));
            return s;
          });
        } else {
          setStreak(1);
          localStorage.setItem('streak', "1");
        }
        localStorage.setItem('lastPracticeDate', today);
      }
    } else {
      const invalidMessage = !hasRealWords ? 'Some words were invalid. Use only alphabetic words with 2+ letters.' : '';
      alert(
        `${hardcoreMode ? 'Hardcore sessions require at least 200 valid words.' : 'Sessions require at least 100 valid words.'} This session had ${validWords} valid ${validWords === 1 ? 'word' : 'words'}. ${invalidMessage}`.trim()
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg">{LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)]}</h2>
              <p className="text-sm text-slate-500">Level {level}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-2xl border border-orange-100 dark:border-orange-900/30">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="font-bold text-orange-700 dark:text-orange-400">{streak} Day Streak</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-500">
            <span>{xpInLevel} XP</span>
            <span>{requiredForNext} XP to Level {level + 1}</span>
          </div>
          <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(xpInLevel / requiredForNext) * 100}%` }}
              className="h-full bg-indigo-500 rounded-full"
            />
          </div>
        </div>
      </div>

      {!isDictating && !isComplete ? (
        <div className="space-y-6">
          {/* Text Input */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
              <Keyboard className="w-5 h-5" />
              <h3>Practice Passage</h3>
            </div>
            <textarea 
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-32 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-indigo-500 resize-none"
              placeholder="Enter text to practice..."
            />
          </div>

          {/* Word Count Panel */}
          {(() => {
            const words = text.trim().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 0);
            const realWords = words.filter(word => 
              word.length >= 3 && 
              /^[a-zA-Z]+$/.test(word) && 
              !/(.)\1{2,}/.test(word)
            );
            const minWords = hardcoreMode ? 200 : 100;
            const hasEnoughWords = realWords.length >= minWords;
            
            return (
              <div className={`rounded-3xl p-4 border-2 transition-colors ${
                hasEnoughWords 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
                  : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {hasEnoughWords ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <XCircle className="w-5 h-5" />
                    )}
                    <span className="font-semibold">
                      {realWords.length} real words
                    </span>
                  </div>
                  <div className="text-sm">
                    {hardcoreMode ? '200+ needed for hardcore' : '100+ needed for session'}
                  </div>
                </div>
                {!hasEnoughWords && (
                  <p className="text-sm mt-2 opacity-80">
                    Add more text to start practicing. Words must be 3+ letters and contain only letters.
                  </p>
                )}
              </div>
            );
          })()}

          {/* Settings Dropdown */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button 
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="w-full p-6 flex items-center justify-between text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                <h3>Settings</h3>
              </div>
              {isSettingsOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            
            <AnimatePresence>
              {isSettingsOpen && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6 space-y-6"
                >
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span>Speaking Rate</span>
                        <span className="text-indigo-600">{Math.round(speakingRate * 100)}%</span>
                      </div>
                      <input 
                        type="range" min="0.5" max="1.5" step="0.1" 
                        value={speakingRate} 
                        onChange={(e) => setSpeakingRate(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Narrator Voice</label>
                      <select
                        value={selectedVoice?.name || ''}
                        onChange={(e) => {
                          const voice = voices.find(v => v.name === e.target.value);
                          setSelectedVoice(voice || null);
                        }}
                        className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        {voices.map(voice => (
                          <option key={voice.name} value={voice.name}>
                            {voice.name} ({voice.lang})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <label className="text-sm font-medium">Keyboard Shortcuts</label>
                        <p className="text-xs text-slate-500">Enable custom key bindings</p>
                      </div>
                      <button
                        onClick={() => setKeyboardShortcutsEnabled(!keyboardShortcutsEnabled)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          keyboardShortcutsEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            keyboardShortcutsEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {keyboardShortcutsEnabled && (
                      <div className="space-y-3">
                        <div className="text-sm font-medium">Key Bindings</div>
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Repeat Word:</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">{repeatKey}</span>
                              <button
                                onClick={() => setSettingKey('repeat')}
                                className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700"
                              >
                                {settingKey === 'repeat' ? 'Press key...' : 'Change'}
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Skip Word:</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">{skipKey}</span>
                              <button
                                onClick={() => setSettingKey('skip')}
                                className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700"
                              >
                                {settingKey === 'skip' ? 'Press key...' : 'Change'}
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Favorite Word:</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">{favoriteKey}</span>
                              <button
                                onClick={() => setSettingKey('favorite')}
                                className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700"
                              >
                                {settingKey === 'favorite' ? 'Press key...' : 'Change'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span>Auto-Check Delay (Base)</span>
                        <span className="text-indigo-600">{baseDelay}s</span>
                      </div>
                      <input 
                        type="range" min="0.5" max="5" step="0.5" 
                        value={baseDelay} 
                        onChange={(e) => setBaseDelay(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span>Length Multiplier (n)</span>
                        <span className="text-indigo-600">{delayN}s/char</span>
                      </div>
                      <input 
                        type="range" min="0.05" max="0.5" step="0.05" 
                        value={delayN} 
                        onChange={(e) => setDelayN(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <label className="text-sm font-medium">Auto-Remove from Review</label>
                        <p className="text-xs text-slate-500">Remove words from review when spelled correctly</p>
                      </div>
                      <button
                        onClick={() => setAutoRemoveFromReview(!autoRemoveFromReview)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          autoRemoveFromReview ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            autoRemoveFromReview ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 mb-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Favorite Words</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Save words during practice with {favoriteKey}.</p>
              </div>
              <span className="text-xs uppercase tracking-[0.2em] text-slate-400">{favorites.length} saved</span>
            </div>
            {favorites.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {favorites.map(word => (
                  <button
                    key={word}
                    onClick={() => toggleFavoriteWord(word)}
                    className="rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-200 px-3 py-1 text-xs font-medium hover:bg-indigo-200 dark:hover:bg-indigo-800 transition"
                  >
                    {word}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">No favorites yet. Start a session and press {favoriteKey} to save words.</p>
            )}
          </div>

          <button 
            onClick={() => startPractice()}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-3xl font-bold text-lg shadow-xl shadow-indigo-200 dark:shadow-none transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-6 h-6 fill-current" />
            Start Session
          </button>
        </div>
      ) : isComplete ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-800 text-center space-y-6"
        >
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
            <Trophy className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">{isReviewMode ? 'Review Complete!' : 'Session Complete!'}</h2>
            <p className="text-slate-500">{isReviewMode ? 'Great job reviewing your spelling.' : 'Great job practicing your spelling.'}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Correct</p>
              <p className="text-2xl font-bold text-indigo-600">{sessionStats.correct} / {sessionStats.total}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Incorrect</p>
              <p className="text-2xl font-bold text-rose-600">{sessionStats.wrong}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{isReviewMode ? 'Words Reviewed' : 'XP Gained'}</p>
              <p className="text-2xl font-bold text-emerald-600">{isReviewMode ? sessionStats.total : `+${sessionStats.xp}`}</p>
            </div>
          </div>

          <button 
            onClick={() => setIsComplete(false)}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all"
          >
            {isReviewMode ? 'Back to Practice' : 'Practice Again'}
          </button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Active Dictation UI */}
          <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 dark:shadow-none relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-indigo-100 font-medium">Word {currentIndex + 1} of {words.length}</span>
                <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold">
                  {sessionStats.correct} correct · {sessionStats.wrong} wrong
                </div>
              </div>
              
              <div className="flex flex-col items-center gap-4 py-4">
                <button 
                  onClick={() => speak(words[currentIndex])}
                  className="w-20 h-20 bg-white text-indigo-600 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                >
                  <Volume2 className="w-10 h-10" />
                </button>
                <p className="text-indigo-100 text-sm font-medium">Click to repeat</p>
              </div>
            </div>
            {/* Decorative background circle */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
          </div>

          <div className="space-y-4">
            <div className="relative">
              <input 
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={handleInputChange}
                autoFocus
                className="w-full py-6 px-8 rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-0 text-2xl font-bold text-center transition-all"
                placeholder="Type what you hear..."
              />
              {feedback && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "absolute -bottom-12 left-0 right-0 text-center font-bold",
                    feedback.type === 'success' ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {feedback.text}
                </motion.div>
              )}
            </div>

            <button 
              onClick={() => setIsDictating(false)}
              className="w-full py-4 text-slate-400 font-medium hover:text-slate-600 transition-colors"
            >
              Quit Session
            </button>

            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Favorite Word</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Press {favoriteKey} or tap below</p>
                </div>
                <button
                  onClick={() => {
                    if (currentWord) {
                      const wasFavorite = isCurrentFavorite;
                      toggleFavoriteWord(currentWord);
                      setFeedback({ text: wasFavorite ? `⭐ Removed ${currentWord} from favorites` : `⭐ Added ${currentWord} to favorites`, type: 'info' });
                    }
                  }}
                  className={cn(
                    "px-4 py-2 rounded-2xl font-semibold transition-all",
                    isCurrentFavorite ? 'bg-amber-500 text-white hover:bg-amber-400' : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200 hover:bg-slate-300'
                  )}
                >
                  {isCurrentFavorite ? 'Unfavorite' : 'Favorite'}
                </button>
              </div>
              {favorites.length > 0 && (
                <div className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                  Favorites: {favorites.slice(0, 10).map(word => (
                    <span key={word} className="inline-flex items-center rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-200 px-3 py-1 mr-2 mb-2 text-xs">
                      {word}
                    </span>
                  ))}
                  {favorites.length > 10 && <span className="text-slate-400">+{favorites.length - 10} more</span>}
                </div>
              )}
            </div>

            {favorites.length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 mt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Favorite Words</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Tap a word to remove it from favorites.</p>
                  </div>
                  <span className="text-xs uppercase tracking-[0.2em] text-slate-400">{favorites.length} saved</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {favorites.map(word => (
                    <button
                      key={word}
                      onClick={() => toggleFavoriteWord(word)}
                      className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-indigo-900/50 transition"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- History Tab ---

function HistoryTab() {
  const [history, setHistory] = useState<SessionHistory[]>([]);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('sessionHistory') || '[]') as SessionHistory[];
    setHistory(saved);
  }, []);

  const clearHistory = () => {
    localStorage.setItem('sessionHistory', '[]');
    setHistory([]);
    setIsConfirmingClear(false);
  };

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-4">
        <History className="w-16 h-16 opacity-20" />
        <p className="font-medium">No sessions recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Recent Sessions</h2>
        {isConfirmingClear ? (
          <div className="flex items-center gap-2">
            <button 
              onClick={clearHistory}
              className="text-rose-500 hover:text-rose-600 text-sm font-bold bg-rose-50 dark:bg-rose-900/20 px-3 py-1 rounded-lg"
            >
              Confirm Clear
            </button>
            <button 
              onClick={() => setIsConfirmingClear(false)}
              className="text-slate-500 hover:text-slate-600 text-sm font-bold"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setIsConfirmingClear(true)}
            className="text-rose-500 hover:text-rose-600 text-sm font-semibold flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-4">
        {history.map((session) => (
          <div key={session.id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
              session.accuracy >= 80 ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : 
              session.accuracy >= 50 ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" :
              "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400"
            )}>
              {session.accuracy >= 80 ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold truncate">{session.passage}</h3>
                <span className="text-xs font-bold text-emerald-600 shrink-0">+{session.xp} XP</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                <span>{new Date(session.date).toLocaleDateString()}</span>
                <span>•</span>
                <span>{session.correct}/{session.total} Correct</span>
                <span>•</span>
                <span className={cn(
                  "font-bold",
                  session.accuracy >= 80 ? "text-emerald-600" : "text-amber-600"
                )}>{session.accuracy}% Accuracy</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Stats Tab ---

function StatsTab() {
  const [history, setHistory] = useState<SessionHistory[]>([]);
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('sessionHistory') || '[]') as SessionHistory[];
    const savedXP = Number(localStorage.getItem('totalXP') || 0);
    const savedStreak = Number(localStorage.getItem('streak') || 0);
    
    setHistory(savedHistory);
    setTotalXP(savedXP);
    setStreak(savedStreak);
  }, []);

  const totalWords = history.reduce((acc, s) => acc + s.total, 0);
  const totalCorrect = history.reduce((acc, s) => acc + s.correct, 0);
  const overallAccuracy = totalWords > 0 ? Math.round((totalCorrect / totalWords) * 100) : 0;

  const calculateLevel = (xp: number) => {
    let level = 1;
    let required = LEVEL_XP_BASE;
    let currentXP = xp;
    while (currentXP >= required) {
      currentXP -= required;
      level++;
      required += LEVEL_XP_INCREMENT;
    }
    return { level, xpInLevel: currentXP, requiredForNext: required };
  };

  const { level, xpInLevel, requiredForNext } = calculateLevel(totalXP);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Your Progress</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard 
          icon={<Zap className="w-6 h-6 text-indigo-500" />}
          label="Total XP"
          value={totalXP.toLocaleString()}
          color="indigo"
        />
        <StatCard 
          icon={<Flame className="w-6 h-6 text-orange-500" />}
          label="Current Streak"
          value={`${streak} Days`}
          color="orange"
        />
        <StatCard 
          icon={<Target className="w-6 h-6 text-emerald-500" />}
          label="Overall Accuracy"
          value={`${overallAccuracy}%`}
          color="emerald"
        />
        <StatCard 
          icon={<BookOpen className="w-6 h-6 text-blue-500" />}
          label="Words Practiced"
          value={totalWords.toLocaleString()}
          color="blue"
        />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">{LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)]}</h3>
            <p className="text-sm text-slate-500">Level {level}</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex justify-between text-sm font-medium">
            <span className="text-slate-500">Progress to Level {level + 1}</span>
            <span className="text-indigo-600 font-bold">{Math.round((xpInLevel / requiredForNext) * 100)}%</span>
          </div>
          <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(xpInLevel / requiredForNext) * 100}%` }}
              className="h-full bg-indigo-500 rounded-full"
            />
          </div>
          <p className="text-xs text-center text-slate-400">
            Earn {requiredForNext - xpInLevel} more XP to reach the next level!
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: string, color: string }) {
  const colors: Record<string, string> = {
    indigo: "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-900/30",
    orange: "bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-900/30",
    emerald: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/30",
    blue: "bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30",
  };

  return (
    <div className={cn("p-6 rounded-3xl border shadow-sm flex items-center gap-4", colors[color])}>
      <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-black">{value}</p>
      </div>
    </div>
  );
}

// --- Review Tab ---

function ReviewTab({ onStartReview }: { onStartReview: () => void }) {
  const [failedWords, setFailedWords] = useState<FailedWord[]>([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('failedWords') || '[]') as FailedWord[];
    setFailedWords(saved.sort((a, b) => b.count - a.count));
  }, []);

  const removeWord = (word: string) => {
    const updated = failedWords.filter(f => f.word !== word);
    setFailedWords(updated);
    localStorage.setItem('failedWords', JSON.stringify(updated));
  };

  const clearReview = () => {
    if (confirm("Clear all review words?")) {
      localStorage.setItem('failedWords', '[]');
      setFailedWords([]);
    }
  };

  if (failedWords.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-4">
        <Star className="w-16 h-16 opacity-20" />
        <p className="font-medium">No words to review. Perfect!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Review List</h2>
        <button 
          onClick={clearReview}
          className="text-rose-500 hover:text-rose-600 text-sm font-semibold flex items-center gap-1"
        >
          <Trash2 className="w-4 h-4" />
          Clear All
        </button>
      </div>

      <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-900/30 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg">
              <Volume2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-indigo-900 dark:text-indigo-100">Smart Review</h3>
              <p className="text-sm text-indigo-700 dark:text-indigo-300">Practice the {failedWords.length} words you've missed recently.</p>
            </div>
          </div>
          {failedWords.length > 0 && (
            <button
              onClick={onStartReview}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-colors shadow-lg"
            >
              Start Review
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {failedWords.map((item) => (
          <div key={item.word} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  window.speechSynthesis.cancel();
                  window.speechSynthesis.speak(new SpeechSynthesisUtterance(item.word));
                }}
                className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-indigo-100 hover:text-indigo-600 transition-colors"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <div>
                <h3 className="font-bold text-lg">{item.word}</h3>
                <p className="text-xs text-slate-500 font-medium">Missed {item.count} times</p>
              </div>
            </div>
            <button 
              onClick={() => removeWord(item.word)}
              className="p-2 text-slate-300 hover:text-emerald-500 transition-colors"
              title="Mark as learned"
            >
              <CheckCircle2 className="w-6 h-6" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AchievementsTab() {
  const [history, setHistory] = useState<SessionHistory[]>([]);
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('sessionHistory') || '[]') as SessionHistory[];
    const savedXP = Number(localStorage.getItem('totalXP') || 0);
    const savedStreak = Number(localStorage.getItem('streak') || 0);
    
    setHistory(savedHistory);
    setTotalXP(savedXP);
    setStreak(savedStreak);
  }, []);

  const totalWords = history.reduce((acc, s) => acc + s.total, 0);
  const totalCorrect = history.reduce((acc, s) => acc + s.correct, 0);

  const achievements = [
    // Session-based achievements
    {
      id: 'first-session',
      title: 'First Steps',
      description: 'Complete your first spelling session',
      icon: '🎯',
      unlocked: history.length > 0,
    },
    {
      id: 'sessions-10',
      title: 'Apprentice',
      description: 'Complete 10 spelling sessions',
      icon: '📝',
      unlocked: history.length >= 10,
    },
    {
      id: 'sessions-20',
      title: 'Scholar',
      description: 'Complete 20 spelling sessions',
      icon: '📝',
      unlocked: history.length >= 20,
    },
    {
      id: 'sessions-30',
      title: 'Expert',
      description: 'Complete 30 spelling sessions',
      icon: '📝',
      unlocked: history.length >= 30,
    },
    {
      id: 'sessions-50',
      title: 'Master',
      description: 'Complete 50 spelling sessions',
      icon: '📝',
      unlocked: history.length >= 50,
    },
    {
      id: 'sessions-100',
      title: 'Grandmaster',
      description: 'Complete 100 spelling sessions',
      icon: '📝',
      unlocked: history.length >= 100,
    },

    // Accuracy achievements
    {
      id: 'perfect-session',
      title: 'Perfectionist',
      description: 'Complete a session with 100% accuracy',
      icon: '💎',
      unlocked: history.some(s => s.accuracy === 100),
    },

    // Streak achievements
    {
      id: 'streak-7',
      title: 'Week Warrior',
      description: 'Maintain a 7-day streak',
      icon: '🔥',
      unlocked: streak >= 7,
    },
    {
      id: 'streak-14',
      title: 'Fortnight Champion',
      description: 'Maintain a 14-day streak',
      icon: '🔥',
      unlocked: streak >= 14,
    },
    {
      id: 'streak-21',
      title: 'Three Week Hero',
      description: 'Maintain a 21-day streak',
      icon: '🔥',
      unlocked: streak >= 21,
    },
    {
      id: 'streak-30',
      title: 'Monthly Master',
      description: 'Maintain a 30-day streak',
      icon: '🔥',
      unlocked: streak >= 30,
    },
    {
      id: 'streak-60',
      title: 'Two Month Titan',
      description: 'Maintain a 60-day streak',
      icon: '🔥',
      unlocked: streak >= 60,
    },

    // Words practiced achievements
    {
      id: 'words-100',
      title: 'Century Club',
      description: 'Practice 100 words total',
      icon: '📚',
      unlocked: totalWords >= 100,
    },
    {
      id: 'words-200',
      title: 'Double Century',
      description: 'Practice 200 words total',
      icon: '📚',
      unlocked: totalWords >= 200,
    },
    {
      id: 'words-300',
      title: 'Triple Century',
      description: 'Practice 300 words total',
      icon: '📚',
      unlocked: totalWords >= 300,
    },
    {
      id: 'words-500',
      title: 'Half Millennium',
      description: 'Practice 500 words total',
      icon: '📚',
      unlocked: totalWords >= 500,
    },
    {
      id: 'words-1000',
      title: 'Thousand Words',
      description: 'Practice 1000 words total',
      icon: '📚',
      unlocked: totalWords >= 1000,
    },
    {
      id: 'words-2000',
      title: 'Two Thousand Club',
      description: 'Practice 2000 words total',
      icon: '📚',
      unlocked: totalWords >= 2000,
    },

    // XP achievements
    {
      id: 'xp-1000',
      title: 'Knowledge Seeker',
      description: 'Earn 1000 XP',
      icon: '🧠',
      unlocked: totalXP >= 1000,
    },
    {
      id: 'xp-2000',
      title: 'Wisdom Collector',
      description: 'Earn 2000 XP',
      icon: '🧠',
      unlocked: totalXP >= 2000,
    },
    {
      id: 'xp-3000',
      title: 'Intellect Master',
      description: 'Earn 3000 XP',
      icon: '🧠',
      unlocked: totalXP >= 3000,
    },
    {
      id: 'xp-5000',
      title: 'Brain Champion',
      description: 'Earn 5000 XP',
      icon: '🧠',
      unlocked: totalXP >= 5000,
    },
    {
      id: 'xp-10000',
      title: 'Genius Level',
      description: 'Earn 10000 XP',
      icon: '🧠',
      unlocked: totalXP >= 10000,
    },

    // Special achievements
    {
      id: 'hardcore-master',
      title: 'Hardcore Master',
      description: 'Complete a session in hardcore mode',
      icon: '💀',
      unlocked: Number(localStorage.getItem('hardcoreCompletions') || 0) > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Achievements</h2>
      <p className="text-slate-600 dark:text-slate-400">Unlock badges by progressing in your spelling journey!</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {achievements.map(achievement => (
          <div
            key={achievement.id}
            className={`p-4 rounded-2xl border-2 transition-all ${
              achievement.unlocked
                ? 'bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-yellow-300 dark:border-yellow-600'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`text-2xl ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}>
                {achievement.icon}
              </div>
              <div className="flex-1">
                <h3 className={`font-bold ${achievement.unlocked ? 'text-yellow-800 dark:text-yellow-200' : 'text-slate-500'}`}>
                  {achievement.title}
                </h3>
                <p className={`text-sm ${achievement.unlocked ? 'text-yellow-700 dark:text-yellow-300' : 'text-slate-400'}`}>
                  {achievement.description}
                </p>
              </div>
              {achievement.unlocked && (
                <div className="text-yellow-500">
                  <Trophy className="w-5 h-5" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
