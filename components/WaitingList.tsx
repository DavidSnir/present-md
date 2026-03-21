'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface WaitingListProps {
  section: string;
}

export default function WaitingList({ section }: WaitingListProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Custom email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setStatus('error');
      setMessage('INVALID EMAIL');
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
      return;
    }

    setStatus('loading');
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_WAITING_LIST_API_URL;
      
      if (!apiUrl) {
        throw new Error('API URL is not defined');
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      setStatus('success');
      setMessage('YOU ARE ON THE LIST');
      setEmail('');
      
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
    } catch (error) {
      console.error('Submission error:', error);
      setStatus('error');
      setMessage('TRY AGAIN LATER');
      
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
    }
  };

  return (
    <div className="mt-8 flex flex-col items-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <form 
        onSubmit={handleSubmit}
        noValidate
        className="relative group w-64"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ENTER EMAIL"
          disabled={status === 'loading' || status === 'success'}
          className={cn(
            "w-full bg-transparent border-b border-zinc-400/40 dark:border-zinc-600/40 py-2 px-1 text-center font-mono text-xs tracking-widest",
            "focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-100 transition-colors",
            "placeholder:text-zinc-400/50 dark:placeholder:text-zinc-600/50 uppercase",
            status === 'loading' && "opacity-50 cursor-not-allowed",
            (status === 'success' || status === 'error') && "border-zinc-900/50 dark:border-zinc-100/50"
          )}
        />
        
        {status === 'success' || status === 'error' ? (
          <div className="mt-4 text-center h-9 flex items-center justify-center">
            <span className={cn(
              "font-mono text-[10px] tracking-[0.3em] uppercase animate-pulse",
              status === 'error' ? "text-red-500/80 dark:text-red-400/80" : "text-zinc-900 dark:text-zinc-100"
            )}>
              {message}
            </span>
          </div>
        ) : (
          <button
            type="submit"
            disabled={status === 'loading'}
            className={cn(
              "mt-4 w-full py-2 border border-zinc-400/40 dark:border-zinc-600/40",
              "hover:bg-zinc-900 hover:text-zinc-100 dark:hover:bg-zinc-100 dark:hover:text-zinc-900",
              "transition-all duration-300 font-mono text-[10px] tracking-[0.3em] uppercase",
              status === 'loading' && "opacity-50 cursor-not-allowed"
            )}
          >
            {status === 'loading' ? 'PROCESSING...' : 'JOIN WAITING LIST'}
          </button>
        )}
      </form>
    </div>
  );
}
