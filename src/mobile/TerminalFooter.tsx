import { useState, useRef, useEffect } from 'react';

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'success' | 'art' | 'secret';
  content: string;
}

interface TerminalFooterProps {
  onUnlockSecret?: () => void;
}

const SECRET_KEY = 'prometheus';

const COMMANDS: Record<string, string | (() => string)> = {
  help: `Available commands:
  whoami     - Identity protocol
  history    - Access logs
  skills     - Neural capabilities
  projects   - Classified files
  contact    - Secure channel
  resume     - Decrypt CV
  clear      - Purge terminal
  hack       - Breach attempt
  sudo       - Root access
  matrix     - Reality check
  decrypt    - Decode message [key]`,

  whoami: `┌─────────────────────────────────────────────────┐
│  SUBJECT: SHASHWAT UPADHYAY                     │
│  ───────────────────────────                    │
│  Classification: ML RESEARCHER                  │
│  Institution: IIT Madras / SAKEC          │
│  Clearance: LEVEL 5                             │
│  Status: ACTIVE                                 │
│                                                 │
│  Specialization:                                │
│  → Deep Learning & Computer Vision              │
│  → Healthcare AI & Digital Twins                │
│  → Cybersecurity & Ethical Hacking              │
│                                                 │
│  Notable: Best Paper Award @ 19                 │
│           ISRO-funded Research                  │
│           National Hackathon Winner             │
└─────────────────────────────────────────────────┘`,

  history: `[ACCESS DENIED]

  Error Code: 0x4D595354455259

  "Shashwat is born to make mysteries,
   not delete history."

  Some logs are meant to remain classified.
  Try 'whoami' instead.`,

  skills: `[NEURAL CAPABILITIES LOADED]

  ⚡ YOLO    ████████████████░░ 90%
  ⚡ CNN     ████████████████░░ 88%
  ⚡ CLIP    ██████████████░░░░ 82%
  ⚡ BLIP    █████████████░░░░░ 80%
  ⚡ LLMs    ███████████████░░░ 85%
  ⚡ PyTorch ███████████████░░░ 85%

  [Core: Python | TensorFlow | OpenCV]`,

  projects: `[CLASSIFIED FILES]

  ┌─ OPERATION GEMINI ──── TOP SECRET
  │  Jaipur Digital Twin (MNIT Jaipur)
  │
  ├─ PROJECT HELIX ─────── CLASSIFIED
  │  BreatheSync - Respiratory Monitoring
  │
  ├─ SENTINEL ───────────── CLASSIFIED
  │  WardOS - Hospital AI Management
  │
  └─ COGNITION ─────────── CONFIDENTIAL
     PrepZen - AI Learning Platform

  Type 'decrypt ${SECRET_KEY}' for hidden chapter.`,

  contact: `[SECURE CHANNEL ESTABLISHED]

  ┌─────────────────────────────────┐
  │  ENCRYPTED COMMUNICATION        │
  ├─────────────────────────────────┤
  │  📧 LinkedIn DMs (Preferred)    │
  │  📸 @_shashwatology (Instagram) │
  │  🐙 GitHub: /Shashwatology           │
  │  🐦 Twitter: @_shashwatology    │
  └─────────────────────────────────┘

  Or use the Voice Assistant for instant response.`,

  resume: `[DECRYPTING CV...]

  ████████████████████ 100%

  Opening classified document...`,

  clear: 'CLEAR',

  hack: () => {
    const responses = [
      '[INTRUSION DETECTED] Firewall engaged. Nice try.',
      '[HONEYPOT] You found a terminal easter egg.',
      '[ACCESS DENIED] Clearance Level 7 required.',
      '[COUNTERMEASURE] Deploying neural defense matrix...',
      '[ERROR] Hacking a hacker? Bold strategy.',
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  },

  sudo: `[sudo] Password for guest: ************

  Authentication failure.

  This incident will be reported.
  Just kidding... maybe. 🐧`,

  matrix: `
  ╔══════════════════════════════════════╗
  ║                                      ║
  ║   W A K E   U P ,   N E O . . .     ║
  ║                                      ║
  ║   The Matrix has you.                ║
  ║   Follow the white rabbit.           ║
  ║                                      ║
  ║   Or just check out my AI projects.  ║
  ║   They're almost as mind-bending.    ║
  ║                                      ║
  ╚══════════════════════════════════════╝`,
};

const EASTER_EGGS: Record<string, string> = {
  'konami': '🎮 ↑↑↓↓←→←→BA - You found the Konami code!',
  '42': 'The answer to life, the universe, and everything.',
  'hello world': 'console.log("Hello, fellow developer! 👋");',
  'coffee': '☕ ERROR: Coffee.exe not found. Productivity halted.',
  'shashwat': '✨ You found me. Welcome to my world.',
  'love': '❤️ Love is the most powerful algorithm.',
  'secret': '🤫 Secrets hide in plain sight. Try "decrypt prometheus"',
  'isro': '🚀 ISRO-funded research: Scientific imaging at IIT (ISM) Dhanbad.',
  'iit': '🎓 IIT Madras: Where dreams become algorithms.',
};

const TerminalFooter = ({ onUnlockSecret }: TerminalFooterProps) => {
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'output', content: '┌──────────────────────────────────────────┐' },
    { type: 'output', content: '│  SHASHWAT TERMINAL v2.0.0                │' },
    { type: 'output', content: '│  "The Invisible Researcher"              │' },
    { type: 'output', content: '└──────────────────────────────────────────┘' },
    { type: 'output', content: '' },
    { type: 'output', content: 'Type "help" for available commands.' },
    { type: 'output', content: 'Type "whoami" to begin.' },
    { type: 'output', content: '' },
  ]);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  const processCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim().toLowerCase();

    if (!trimmedCmd) return;

    setCommandHistory(prev => [...prev, trimmedCmd]);
    setHistoryIndex(-1);
    setLines(prev => [...prev, { type: 'input', content: `guest@shashwat:~$ ${cmd}` }]);

    // Check for decrypt command
    if (trimmedCmd.startsWith('decrypt ')) {
      const key = trimmedCmd.split(' ')[1];
      if (key === SECRET_KEY) {
        setLines(prev => [...prev, {
          type: 'secret',
          content: `[DECRYPTION SUCCESSFUL]

  ██████╗ ██████╗  ██████╗ ███╗   ███╗███████╗████████╗██╗  ██╗███████╗██╗   ██╗███████╗
  ██╔══██╗██╔══██╗██╔═══██╗████╗ ████║██╔════╝╚══██╔══╝██║  ██║██╔════╝██║   ██║██╔════╝
  ██████╔╝██████╔╝██║   ██║██╔████╔██║█████╗     ██║   ███████║█████╗  ██║   ██║███████╗
  ██╔═══╝ ██╔══██╗██║   ██║██║╚██╔╝██║██╔══╝     ██║   ██╔══██║██╔══╝  ██║   ██║╚════██║
  ██║     ██║  ██║╚██████╔╝██║ ╚═╝ ██║███████╗   ██║   ██║  ██║███████╗╚██████╔╝███████║
  ╚═╝     ╚═╝  ╚═╝ ╚═════╝ ╚═╝     ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚══════╝ ╚═════╝ ╚══════╝

  HIDDEN CHAPTER UNLOCKED. Launching cinematic mode...`
        }]);
        onUnlockSecret?.();
        return;
      } else {
        setLines(prev => [...prev, {
          type: 'error',
          content: `[DECRYPTION FAILED] Invalid key: "${key}". The secret remains hidden.`
        }]);
        return;
      }
    }

    // Easter eggs
    if (Object.prototype.hasOwnProperty.call(EASTER_EGGS, trimmedCmd)) {
      setLines(prev => [...prev, { type: 'success', content: EASTER_EGGS[trimmedCmd] }]);
      return;
    }

    // Clear command
    if (trimmedCmd === 'clear') {
      setLines([
        { type: 'output', content: 'Terminal cleared.' },
        { type: 'output', content: '' },
      ]);
      return;
    }

    // Resume command
    if (trimmedCmd === 'resume') {
      setLines(prev => [...prev, { type: 'success', content: COMMANDS.resume as string }]);
      window.open(import.meta.env.BASE_URL + "Shashwat-Upadhyay-Resume.pdf", '_blank', 'noopener');
      return;
    }

    // Standard commands
    const command = Object.prototype.hasOwnProperty.call(COMMANDS, trimmedCmd) ? COMMANDS[trimmedCmd] : undefined;

    if (command) {
      const output = typeof command === 'function' ? command() : command;
      setLines(prev => [...prev, { type: 'output', content: output }]);
    } else {
      setLines(prev => [...prev, {
        type: 'error',
        content: `Command not found: ${trimmedCmd}. Type "help" for available commands.`
      }]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      processCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return <div className="terminal-pane">
    <div className="terminal-output" ref={terminalRef} role="log" aria-label="Terminal output">{lines.map((line, i) => <pre key={i}>{line.content}</pre>)}</div>
    <label><span>guest@su ~ $</span><input autoFocus aria-label="Terminal command" value={input} onChange={event => setInput(event.target.value)} onKeyDown={handleKeyDown} spellCheck={false} autoComplete="off" /></label>
  </div>;
};
export default TerminalFooter;
