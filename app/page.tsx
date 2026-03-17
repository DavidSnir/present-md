'use client';

import { useState, useEffect } from 'react';
import { parseMarkdownToSlides, Slide } from '@/lib/markdown';
import { PresentationEngine } from '@/components/PresentationEngine';

export default function Home() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPresentation() {
      try {
        const fileName = 'אקסל התנהלות כלכלית.md';
        const response = await fetch(`/${fileName}`);
        const markdown = await response.text();
        const generatedSlides = parseMarkdownToSlides(markdown, fileName);
        setSlides(generatedSlides);
      } catch (error) {
        console.error('Failed to load presentation:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadPresentation();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        <div className="absolute inset-0 bg-dots animate-dots opacity-20" />
        <div className="h-4 w-px bg-zinc-400 dark:bg-zinc-500 animate-pulse relative z-10" />
      </div>
    );
  }

  return (
    <main className="h-screen w-full">
      <PresentationEngine slides={slides} />
    </main>
  );
}
