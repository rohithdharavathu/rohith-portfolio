'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ChatMessage from './ChatMessage';
import { sendChatMessage } from '@/lib/api';

interface Message { role: 'user' | 'assistant'; content: string; }

const DEMO_Q = "What makes Rohith different from other ML engineers?";
const DEMO_A = "Most ML engineers stop at model training. I build the full system - from data pipeline to production API, reaching 10M+ users at HDFC, to the AI agent you're talking to right now. Outside of work I build things like CodeSage AI out of pure curiosity. The difference: I care about systems that actually work in production, not just Jupyter notebooks.";

const SUGGESTED = [
  "What has Rohith built in GenAI?",
  "How does CodeSage work?",
  "What's Rohith's experience at HDFC?",
];

export default function AgentPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [demoActive, setDemoActive] = useState(false);
  const [demoPlayed, setDemoPlayed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Ref so cancelDemo() can be called synchronously from input handlers
  const cancelDemoRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  useEffect(() => {
    if (demoPlayed) return;
    setDemoPlayed(true);
    setDemoActive(true);
    let cancelled = false;

    cancelDemoRef.current = () => {
      cancelled = true;
      setDemoActive(false);
      setStreamingContent('');
    };

    const play = async () => {
      await new Promise((r) => setTimeout(r, 700));
      if (cancelled) return;
      setMessages([{ role: 'user', content: DEMO_Q }]);
      await new Promise((r) => setTimeout(r, 400));
      if (cancelled) return;
      for (let i = 0; i <= DEMO_A.length; i += 4) {
        if (cancelled) return;
        setStreamingContent(DEMO_A.slice(0, i));
        await new Promise((r) => setTimeout(r, 16));
      }
      if (cancelled) return;
      setStreamingContent('');
      setMessages([{ role: 'user', content: DEMO_Q }, { role: 'assistant', content: DEMO_A }]);
      setDemoActive(false);
      cancelDemoRef.current = null;
    };
    play();
    return () => {
      cancelled = true;
      cancelDemoRef.current = null;
    };
  }, [demoPlayed]);

  // Cancel demo and clear its messages so the user starts fresh
  const interruptDemo = useCallback(() => {
    if (cancelDemoRef.current) {
      cancelDemoRef.current();
      cancelDemoRef.current = null;
      setMessages([]);
      setStreamingContent('');
    }
  }, []);

  const sendMessage = useCallback(async (query: string) => {
    if (!query.trim() || loading) return;
    // If demo is still running, cancel it first
    if (demoActive) interruptDemo();
    setMessages((prev) => [...prev, { role: 'user', content: query }]);
    setInput('');
    setLoading(true);
    setStreamingContent('');
    let accumulated = '';
    await sendChatMessage(
      query,
      (chunk) => { accumulated += chunk; setStreamingContent(accumulated); },
      () => { setMessages((prev) => [...prev, { role: 'assistant', content: accumulated }]); setStreamingContent(''); setLoading(false); },
      (err) => { setMessages((prev) => [...prev, { role: 'assistant', content: err }]); setStreamingContent(''); setLoading(false); }
    );
  }, [loading, demoActive, interruptDemo]);

  return (
    <div style={{
      width: '100%',
      maxWidth: '600px',
      height: '440px',
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(255,255,255,0.72)',
      border: '1px solid rgba(20,99,255,0.3)',
      borderRadius: '20px',
      overflow: 'hidden',
      boxShadow: '0 24px 80px rgba(31,48,71,0.14), 0 0 24px rgba(20,99,255,0.08)',
    }}>
      {/* Header */}
      <div style={{
        height: '56px', flexShrink: 0,
        background: 'linear-gradient(135deg, rgba(20,99,255,0.13), rgba(0,184,148,0.13))',
        borderBottom: '1px solid rgba(7,17,31,0.09)',
        display: 'flex', alignItems: 'center',
        padding: '0 16px', gap: '10px',
      }}>
        <div style={{
          width: '34px', height: '34px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #1463ff, #00b894)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, fontSize: '0.7rem', fontWeight: 800,
          color: 'white', fontFamily: "'Bricolage Grotesque', sans-serif",
        }}>
          RD
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#07111f', lineHeight: 1.2 }}>
            Rohith&apos;s AI
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '1px' }}>
            <span className="pulse-dot" style={{ width: '5px', height: '5px' }} />
            <span style={{ fontSize: '0.65rem', color: '#00b894', fontFamily: "'DM Mono', monospace" }}>
              {demoActive ? 'Typing demo...' : 'Online - Ask me anything'}
            </span>
          </div>
        </div>
        {demoActive && (
          <span style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: '0.62rem', color: '#536173',
            background: 'rgba(255,255,255,0.72)',
            border: '1px solid rgba(7,17,31,0.09)',
            borderRadius: '4px',
            padding: '3px 8px',
          }}>
            DEMO
          </span>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((msg, i) => (
          <ChatMessage key={i} role={msg.role} content={msg.content} />
        ))}
        {streamingContent && (
          <ChatMessage role="assistant" content={streamingContent} isStreaming />
        )}
        {loading && !streamingContent && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #1463ff, #00b894)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, fontSize: '0.58rem', fontWeight: 700,
              color: 'white', fontFamily: "'Bricolage Grotesque', sans-serif",
            }}>
              AI
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.72)', border: '1px solid rgba(7,17,31,0.09)',
              borderRadius: '4px 16px 16px 16px', padding: '12px 16px',
              display: 'flex', gap: '4px', alignItems: 'center',
            }}>
              {[0, 1, 2].map((j) => (
                <motion.div
                  key={j}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 0.9, delay: j * 0.18 }}
                  style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#1463ff' }}
                />
              ))}
            </div>
          </div>
        )}
        {!demoActive && messages.length === 0 && !streamingContent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
            {SUGGESTED.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                style={{
                  background: 'rgba(20,99,255,0.07)', border: '1px solid rgba(20,99,255,0.22)',
                  borderRadius: '8px', padding: '9px 12px', color: '#07111f',
                  fontSize: '13px', fontFamily: "'Inter', sans-serif",
                  textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => { (e.currentTarget).style.background = 'rgba(20,99,255,0.14)'; (e.currentTarget).style.borderColor = 'rgba(20,99,255,0.45)'; }}
                onMouseLeave={(e) => { (e.currentTarget).style.background = 'rgba(20,99,255,0.07)'; (e.currentTarget).style.borderColor = 'rgba(20,99,255,0.22)'; }}
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input - never disabled, demo cancels on interaction */}
      <div style={{ borderTop: '1px solid rgba(7,17,31,0.09)', padding: '10px 14px', flexShrink: 0 }}>
        <form
          onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
          style={{ position: 'relative' }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => {
              if (demoActive) interruptDemo();
              setInput(e.target.value);
            }}
            onFocus={(e) => {
              if (demoActive) interruptDemo();
              e.target.style.borderColor = 'rgba(20,99,255,0.5)';
            }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(7,17,31,0.11)'; }}
            placeholder="Ask me anything about Rohith..."
            disabled={loading}
            style={{
              width: '100%', background: 'rgba(255,255,255,0.82)',
              border: '1px solid rgba(7,17,31,0.11)',
              borderRadius: '12px', padding: '9px 46px 9px 14px',
              color: '#07111f', fontFamily: "'Inter', sans-serif",
              fontSize: '0.85rem', outline: 'none', transition: 'border-color 0.2s',
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            style={{
              position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)',
              width: '30px', height: '30px', borderRadius: '50%',
              background: input.trim() && !loading
                ? 'linear-gradient(135deg, #1463ff, #00b894)'
                : 'rgba(7,17,31,0.06)',
              border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: input.trim() && !loading ? 'pointer' : 'default',
              transition: 'all 0.2s',
            }}
          >
            <ArrowRight size={14} color={input.trim() && !loading ? 'white' : '#536173'} />
          </button>
        </form>
      </div>
    </div>
  );
}


