'use client';

import { useState, useEffect, useCallback } from 'react';
import { Slide } from '@/lib/markdown';
import { SlideRenderer } from './SlideRenderer';
import { cn } from '@/lib/utils';
import { useSlideSplitter } from '@/hooks/useSlideSplitter';
import { GoHome } from 'react-icons/go';

interface PresentationEngineProps {
  slides: Slide[];
  onBack?: () => void;
}

export function PresentationEngine({ slides, onBack }: PresentationEngineProps) {
  const { processedSlides, measurerRef } = useSlideSplitter(slides);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Use processed slides if available, otherwise fall back to initial slides
  const effectiveSlides = processedSlides.length > 0 ? processedSlides : slides;

  // Sync index when slides change (Render phase sync)
  if (currentSlideIndex >= effectiveSlides.length && effectiveSlides.length > 0) {
    setCurrentSlideIndex(Math.max(0, effectiveSlides.length - 1));
  }

  const goToSlide = useCallback((index: number) => {
    if (index >= 0 && index < effectiveSlides.length) {
      setCurrentSlideIndex(index);
    }
  }, [effectiveSlides.length]);

  const nextSlide = useCallback(() => {
    goToSlide(currentSlideIndex + 1);
  }, [currentSlideIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(currentSlideIndex - 1);
  }, [currentSlideIndex, goToSlide]);

  const isRtl = effectiveSlides[0]?.isRtl;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isNext = isRtl 
        ? e.key === 'ArrowLeft' || e.key === 'Space' 
        : e.key === 'ArrowRight' || e.key === 'Space';
      const isPrev = isRtl 
        ? e.key === 'ArrowRight' 
        : e.key === 'ArrowLeft';

      if (isNext) {
        e.preventDefault();
        nextSlide();
      } else if (isPrev) {
        e.preventDefault();
        prevSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide, isRtl]);

  if (effectiveSlides.length === 0) return null;

  return (
    <div 
      className="relative flex flex-col items-center justify-center w-full h-full min-h-screen bg-[#fafafa] dark:bg-zinc-950 overflow-hidden select-none font-sans"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Main Presentation Content */}
      <main className="flex-1 flex items-center justify-center w-full max-w-6xl mx-auto px-12 py-60 overflow-auto relative z-10">
        <div className="relative w-full max-w-5xl h-full flex items-center justify-center p-20 transition-all duration-700">
          <SlideRenderer slide={effectiveSlides[currentSlideIndex]} key={effectiveSlides[currentSlideIndex].id} />
          
          {/* Hidden Measurer for Slide Splitting */}
          <div 
            ref={measurerRef} 
            className="absolute inset-0 flex flex-col items-center justify-center w-full h-full max-w-4xl px-8 sm:px-16 opacity-0 pointer-events-none z-[-1] invisible" 
            aria-hidden="true" 
          />
        </div>
      </main>

      {/* Navigation & Counter Assembly */}
      <div className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-xl px-12 z-20 flex flex-col gap-6">
        {/* Navigation Pillars - Always LTR to align with the counter on the left in RTL mode */}
        <nav className="w-full flex items-end justify-between relative h-6">
          {effectiveSlides.map((slide, index) => {
            const isActive = index === currentSlideIndex;
            const isPast = index < currentSlideIndex;
            
            return (
              <button
                key={slide.id}
                onClick={(e) => {
                  goToSlide(index);
                  e.currentTarget.blur();
                }}
                className="relative flex flex-col-reverse items-center group transition-all duration-300 h-full before:absolute before:-inset-x-2 before:-inset-y-2 before:content-['']"
              >
                {/* Pillar Marker */}
                <div className={cn(
                  "w-[2px] rounded-full transition-all duration-500",
                  // Height logic - Titles and H1 are h-4, H2 (content) is h-3
                  slide.type === 'section' || slide.type === 'title'
                    ? "h-4"
                    : "h-3",
                  // Color logic
                  isActive
                    ? "bg-zinc-900 dark:bg-zinc-100"
                    : isPast
                      ? "bg-zinc-400 dark:bg-zinc-600"
                      : "bg-zinc-200 dark:bg-zinc-800 group-hover:bg-zinc-400 dark:group-hover:bg-zinc-600"
                )} />
                
                {/* Tooltip / Hint on hover */}
                <div className="absolute bottom-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
                   <span className="text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500 font-medium">
                     {slide.title}
                   </span>
                </div>
              </button>
            );
          })}
        </nav>
        
        {/* Presentation Info: Title and Slide Counter */}
        <div className={cn(
          "flex justify-between items-center text-[10px] uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-600 font-mono",
          isRtl ? "flex-row-reverse" : "flex-row"
        )}>
          {/* Presentation Title (from the title slide) with Home Button - Force LTR for icon position */}
          <div className="flex items-center gap-3 truncate max-w-[80%] ltr" dir="ltr">
            {onBack && (
              <button 
                onClick={onBack}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-300 flex-shrink-0 p-0 m-0 leading-none flex items-center justify-center -ml-[1px] -translate-y-[1px]"
                title="Back to Home"
              >
                <GoHome size={16} />
              </button>
            )}

            <span className="truncate">
              {effectiveSlides[0].title}
            </span>
          </div>

          {/* Slide Counter */}
          <div className="whitespace-nowrap">
            {String(currentSlideIndex + 1).padStart(2, '0')} / {String(effectiveSlides.length).padStart(2, '0')}
          </div>
        </div>
      </div>
    </div>
  );
}
