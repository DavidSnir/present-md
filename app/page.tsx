'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import WaitingList from '@/components/WaitingList';
import { parseMarkdownToSlides, Slide } from '@/lib/markdown';
import { PresentationEngine } from '@/components/PresentationEngine';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NAV_ITEMS = ['Upload', 'Browse', 'Account'];
const ITEM_HEIGHT = 80; // height in pixels

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showError, setShowError] = useState(false);
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear error after a delay
  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => setShowError(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showError]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (slides) return; // Don't handle home navigation if presentation is active
      
      if (e.key === 'ArrowUp') {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
      } else if (e.key === 'ArrowDown') {
        setActiveIndex((prev) => (prev < NAV_ITEMS.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'Home') {
        setActiveIndex(0);
      } else if (e.key === 'End') {
        setActiveIndex(NAV_ITEMS.length - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slides]);

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const parsedSlides = parseMarkdownToSlides(content, file.name);
        setSlides(parsedSlides);
      }
    };
    reader.readAsText(file);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    if (activeIndex !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    
    // Signal that we only accept copies of files
    if (e.dataTransfer.types.includes('Files')) {
      e.dataTransfer.dropEffect = 'copy';
      setIsDragging(true);
    }
  }, [activeIndex]);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    if (activeIndex !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, [activeIndex]);

  const onDrop = useCallback((e: React.DragEvent) => {
    if (activeIndex !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    
    // Robust filter: Check extension OR MIME type (some IDEs set text/markdown)
    const mdFiles = files.filter(file => {
      const name = file.name.toLowerCase();
      const type = file.type.toLowerCase();
      return name.endsWith('.md') || type === 'text/markdown' || type === 'text/x-markdown';
    });

    if (mdFiles.length > 0) {
      console.log('Markdown file accepted:', mdFiles[0].name);
      setShowError(false);
      handleFile(mdFiles[0]);
    } else {
      // If no files but maybe text/uri-list (common for VS Code dragging paths)
      const uriList = e.dataTransfer.getData('text/uri-list');
      if (uriList && uriList.toLowerCase().endsWith('.md')) {
         console.log('Markdown URI accepted:', uriList);
         setShowError(false);
         // Note: text/uri-list usually contains URLs, we can't easily read them 
         // without fetching if they are remote, but if it's a file path it might be tricky.
         // For now we prioritize actual File objects from e.dataTransfer.files
         return;
      }

      console.log('Drop rejected: Only .md files are allowed.');
      setShowError(true);
    }
  }, [activeIndex, handleFile]);

  const handleUploadClick = () => {
    if (activeIndex === 0) {
      fileInputRef.current?.click();
    }
  };

  if (slides) {
    return (
      <PresentationEngine slides={slides} onBack={() => setSlides(null)} />
    );
  }

  return (
    <main className="flex h-screen w-full bg-[#fafafa] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans overflow-hidden">
      {/* Sidebar Navigation - Left Half */}
      <div className="relative w-1/2 h-full overflow-hidden border-r border-zinc-100 dark:border-zinc-900 flex items-center justify-center">
        <div className="relative w-[320px] h-full flex items-center">
          <div className="absolute left-0 z-20 text-zinc-900 dark:text-zinc-100 font-mono text-6xl font-bold animate-pulse -translate-y-[4px]">
            &gt;
          </div>

          <div 
            className="absolute left-12 transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] flex flex-col items-start"
            style={{ 
              top: '50%',
              transform: `translateY(-${activeIndex * ITEM_HEIGHT + (ITEM_HEIGHT / 2)}px)` 
            }}
          >
            {NAV_ITEMS.map((item, index) => (
              <div
                key={item}
                className={cn(
                  "relative flex items-center transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  index === activeIndex ? "opacity-100" : "opacity-30"
                )}
                style={{ height: `${ITEM_HEIGHT}px` }}
              >
                <button
                  onClick={() => setActiveIndex(index)}
                  aria-current={index === activeIndex ? 'page' : undefined}
                  className={cn(
                    "text-5xl font-semibold tracking-[0.2em] uppercase transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] focus:outline-none text-left",
                    index === activeIndex ? "scale-100" : "scale-95 hover:opacity-100"
                  )}
                >
                  {item}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area - Right Half */}
      <div 
        className={cn(
          "w-1/2 h-full flex flex-col justify-center items-center relative overflow-hidden transition-all duration-700 ease-in-out cursor-pointer",
          "bg-zinc-300 dark:bg-zinc-900"
        )}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={handleUploadClick}
      >
        {/* Decorative background for content area */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-zinc-400)_0%,_transparent_1px)] dark:bg-[radial-gradient(circle_at_center,_var(--color-zinc-600)_0%,_transparent_1px)] [background-size:48px_48px] opacity-10 dark:opacity-10" />

        {/* Content Label */}
        <div className="relative z-10 flex flex-col items-center justify-center">
          <div className="relative flex flex-col items-center">
            <span 
              className={cn(
                "text-5xl font-semibold tracking-[0.2em] uppercase text-zinc-900/80 dark:text-zinc-100/80 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
                isDragging ? "scale-110 text-zinc-900 dark:text-zinc-100" : ""
              )}
            >
              {activeIndex === 0 ? "DROP FILE" : NAV_ITEMS[activeIndex]}
            </span>
            
            {/* Error Message - Absolutely positioned to prevent pushing the text up */}
            <div className={cn(
              "absolute top-full left-1/2 -translate-x-1/2 mt-2 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] whitespace-nowrap",
              activeIndex === 0 && showError ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
            )}>
              <p className="text-red-600/80 dark:text-red-500/80 uppercase tracking-[0.2em] text-[10px] font-bold drop-shadow-[0_0_8px_rgba(220,38,38,0.2)]">
                Thats not an .md file
              </p>
            </div>
          </div>
          
          {activeIndex !== 0 && (
            <WaitingList section={NAV_ITEMS[activeIndex]} />
          )}
        </div>

        {/* Hidden File Input */}
        <input 
          ref={fileInputRef}
          type="file" 
          accept=".md" 
          className="hidden" 
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              console.log('File selected:', file.name);
              handleFile(file);
            }
          }}
        />
      </div>
    </main>
  );
}
