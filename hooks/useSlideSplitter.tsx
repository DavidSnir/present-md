'use client';

import { useState, useEffect, useRef } from 'react';
import { Slide } from '@/lib/markdown';
import ReactMarkdown from 'react-markdown';
import { createRoot, Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { cn } from '@/lib/utils';


const getHeaderLevel = (line: string) => {
  const match = line.match(/^(#{1,6})\s/);
  return match ? match[1].length : 0;
};

export function useSlideSplitter(slides: Slide[]) {
  const [processedSlides, setProcessedSlides] = useState<Slide[]>([]);
  const [isProcessing, setIsProcessing] = useState(true);
  const measurerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slides.length || !measurerRef.current) return;

    let aborted = false;
    let root: Root | null = null;
    const container = measurerRef.current!;

    const processSlides = async () => {
      setIsProcessing(true);
      const newSlides: Slide[] = [];
      
      // Initialize React Root
      // We must check if root exists or recreate.
      // Since strict mode mounts/unmounts, we should assume new root needed.
      root = createRoot(container);

      try {
        for (const slide of slides) {
          if (aborted) break;

          // If it's a title slide or empty, just keep it
          if (slide.type === 'title' || !slide.content) {
            newSlides.push({ ...slide, index: newSlides.length });
            continue;
          }

          const lines = slide.content.split('\n');
          let remainingLines = [...lines];
          let safetyCounter = 0;
          
          while (remainingLines.length > 0 && safetyCounter < 50) {
            safetyCounter++;
            
            let low = 0;
            let high = remainingLines.length;
            let bestFitIndex = 0;
            
            while (low <= high) {
              const mid = Math.floor((low + high) / 2);
              if (mid === 0) {
                  low = 1;
                  continue;
              }

              const testLines = remainingLines.slice(0, mid);
              const testMarkdown = testLines.join('\n');
              
              flushSync(() => {
                if (slide.type === 'section') {
                  // Replicate Section Layout
                   root!.render(
                      <div className={cn(
                        "w-full flex h-full items-center",
                        slide.subheadings && slide.subheadings.length > 0 
                          ? "flex-col md:flex-row justify-center gap-0" 
                          : "flex-col justify-center space-y-16"
                      )}>
                        <div className={cn(
                          "flex flex-col justify-center",
                          slide.subheadings && slide.subheadings.length > 0 
                            ? "w-full md:w-1/2 px-8 sm:px-12 py-8" 
                            : "w-full max-w-2xl"
                        )}>
                          <div className="space-y-6">
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[0.15em] uppercase leading-tight">
                              {slide.title}
                            </h1>
                            <div className="prose prose-lg dark:prose-invert prose-zinc max-w-none leading-relaxed">
                              <ReactMarkdown>{testMarkdown}</ReactMarkdown>
                            </div>
                          </div>
                        </div>
                        {/* We don't need to render the right side (subheadings) for height measurement 
                            unless it pushes the height? 
                            Actually, the container height check should capture overall height.
                            But the left side is what grows with content.
                        */}
                      </div>
                   );
                } else {
                  // Replicate Content Layout
                   root!.render(
                      <div className="w-full space-y-6 max-w-2xl mx-auto">
                         <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-black dark:text-white">
                            {slide.title}
                         </h2>
                         <div className="prose prose-lg dark:prose-invert prose-zinc max-w-none leading-relaxed">
                          <ReactMarkdown>{testMarkdown}</ReactMarkdown>
                        </div>
                      </div>
                   );
                }
              });

              if (container.scrollHeight <= container.clientHeight) {
                bestFitIndex = mid;
                low = mid + 1;
              } else {
                high = mid - 1;
              }
            }
            
            let splitIndex = bestFitIndex;
            
            // If we consumed everything
            if (splitIndex >= remainingLines.length) {
               newSlides.push({
                 ...slide,
                 id: `${slide.id}-${newSlides.length}`,
                 content: remainingLines.join('\n'),
                 index: newSlides.length
               });
               break;
            }

            // H3/H4 Logic
            let sectionStartIndex = -1;
            let inSection = false;
            
            for (let i = splitIndex - 1; i >= 0; i--) {
               const line = remainingLines[i];
               const level = getHeaderLevel(line);
               
               if (level === 3 || level === 4) {
                 sectionStartIndex = i;
                 inSection = true;
                 break; 
               }
               if (level === 1 || level === 2) break;
            }
            
            if (inSection && sectionStartIndex > 0) {
              splitIndex = sectionStartIndex;
            }

            // List Context Protection
            // If the split line starts with spaces or tabs, it's a nested item or a continuation.
            // Move backwards until we find the parent (the non-indented line).
            const isIndented = (line: string) => line && /^\s+/.test(line);
            
            if (splitIndex < remainingLines.length && isIndented(remainingLines[splitIndex])) {
                let currentLine = splitIndex;
                // Walk back as long as the line is indented
                while (currentLine > 0 && isIndented(remainingLines[currentLine])) {
                    currentLine--;
                }
                
                // If we found a parent, and it's not the very beginning of the slide 
                // (to avoid infinite loops or empty slides)
                if (currentLine >= 0 && currentLine < splitIndex) {
                    splitIndex = currentLine;
                }
            }
            
            if (splitIndex === 0) splitIndex = 1;
            
            const slideContent = remainingLines.slice(0, splitIndex).join('\n');
            const nextContentLines = remainingLines.slice(splitIndex);
            
            newSlides.push({
              ...slide,
              id: `${slide.id}-${newSlides.length}`,
              content: slideContent,
              index: newSlides.length
            });
            
            remainingLines = nextContentLines;
          }
        }
      } catch (e) {
          console.error("Splitter error:", e);
      } finally {
        if (root) {
            // Use setTimeout to unmount to avoid synchronous unmount issues during render phase?
            // Actually synchronous unmount is fine if not inside a component render.
            // But we are in async function.
            root.unmount();
        }
        if (measurerRef.current) {
            measurerRef.current.innerHTML = '';
        }
      }
      
      if (!aborted) {
        setProcessedSlides(newSlides);
        setIsProcessing(false);
      }
    };

    const timeoutId = setTimeout(() => {
      processSlides();
    }, 0);

    return () => {
      aborted = true;
      clearTimeout(timeoutId);
      // Note: we can't easily cancel the async loop, but the 'aborted' flag prevents state updates.
      // The 'finally' block within processSlides will handle unmounting the React root.
    };
  }, [slides]);

  return { processedSlides, isProcessing, measurerRef };
}
