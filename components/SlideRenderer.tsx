'use client';

import ReactMarkdown from 'react-markdown';
import { Slide } from '@/lib/markdown';
import { cn } from '@/lib/utils';

interface SlideRendererProps {
  slide: Slide;
  className?: string;
}

export function SlideRenderer({ slide, className }: SlideRendererProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center w-full h-full max-w-4xl px-8 sm:px-16 animate-in fade-in duration-700 font-sans text-start",
      className
    )}>
      {slide.type === 'title' && (
        <div className="w-full space-y-4 text-center">
          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-black dark:text-white uppercase tracking-[0.2em]">
            {slide.title}
          </h1>
        </div>
      )}

      {slide.type === 'section' && (
        <div className="w-full space-y-6">
          {/* H1 Title - Above everything */}
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-widest text-black dark:text-white uppercase leading-tight text-start">
            {slide.title}
          </h1>

          <div className={cn(
            "w-full flex",
            slide.content && slide.subheadings && slide.subheadings.length > 0 
              ? "flex-col md:flex-row items-center justify-center gap-0" 
              : "flex-col items-start justify-start"
          )}>
            {/* Main Content Side (Intro) */}
            {slide.content && (
              <div className={cn(
                "flex flex-col justify-center",
                slide.subheadings && slide.subheadings.length > 0 
                  ? "w-full md:w-1/2 pe-8 sm:pe-12 py-2" 
                  : "w-full py-2",
                "text-start"
              )}>
                <div className="prose prose-lg dark:prose-invert prose-zinc max-w-none leading-relaxed text-zinc-600 dark:text-zinc-400 text-start">
                  <ReactMarkdown>{slide.content}</ReactMarkdown>
                </div>
              </div>
            )}

            {/* Vertical Divider - Only if both exist */}
            {slide.content && slide.subheadings && slide.subheadings.length > 0 && (
              <div className="hidden md:block h-32 w-px bg-zinc-900 dark:bg-zinc-100 opacity-20" />
            )}

            {/* Table of Contents Side (H2 list) */}
            {slide.subheadings && slide.subheadings.length > 0 && (
              <div className={cn(
                "flex flex-col justify-center text-start",
                slide.content 
                  ? "w-full md:w-1/2 ps-8 sm:ps-12 py-2" 
                  : "w-full py-4"
              )}>
                <div className="space-y-4">
                  {slide.subheadings.map((sub, i) => (
                    <div 
                      key={i} 
                      className="text-lg font-medium text-zinc-500 dark:text-zinc-500 uppercase tracking-[0.2em] leading-relaxed flex items-center gap-4"
                    >
                      <div className="w-1.5 h-1.5 bg-zinc-300 dark:bg-zinc-700 shrink-0" />
                      <span>{sub}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {slide.type === 'content' && (
        <div className="w-full space-y-6 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-black dark:text-white text-start">
            {slide.title}
          </h2>
          <div className="prose prose-lg dark:prose-invert prose-zinc max-w-none leading-relaxed text-zinc-700 dark:text-zinc-300 text-start">
            <ReactMarkdown>{slide.content || ''}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
