'use client';

import { useState, useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import ReactMarkdown from 'react-markdown';
import { Slide } from '@/lib/markdown';
import { cn } from '@/lib/utils';
import React, { ReactNode } from 'react';

export function useSlidePagination(initialSlides: Slide[]) {
  const [processedSlides, setProcessedSlides] = useState<Slide[]>(initialSlides);
  const [isMeasuring, setIsMeasuring] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!containerRef.current || initialSlides.length === 0) return;

    const measureAndSplit = async () => {
      const sandbox = document.createElement('div');
      sandbox.style.position = 'absolute';
      sandbox.style.visibility = 'hidden';
      sandbox.style.top = '0';
      sandbox.style.left = '0';
      sandbox.style.width = `${containerRef.current?.clientWidth || 1024}px`;
      sandbox.style.height = `${containerRef.current?.clientHeight || 768}px`;
      sandbox.className = "font-sans antialiased box-border px-8 sm:px-16";

      document.body.appendChild(sandbox);

      const newSlides: Slide[] = [];
      let currentGlobalIndex = 0;

      for (const slide of initialSlides) {
        if (slide.type === 'title') {
          newSlides.push({ ...slide, index: currentGlobalIndex++ });
          continue;
        }

        // Classes for measurement (must include prose to get correct sizing)
        const measureClass = cn(
          "prose prose-lg dark:prose-invert prose-zinc max-w-none leading-relaxed text-zinc-600 dark:text-zinc-400 flow-root",
          slide.isRtl && "text-right"
        );
        
        // Classes for final output (inside SlideRenderer which already has prose context)
        // We only need flow-root to preserve the margin behavior we measured.
        const outputClass = cn(
          "flow-root",
          slide.isRtl && "text-right"
        );

        const renderToNodes = (markdown: string) => {
          return new Promise<HTMLElement>((resolve) => {
            const wrapper = document.createElement('div');
            wrapper.className = measureClass;
            
            const tempRoot = createRoot(wrapper);
            tempRoot.render(<ReactMarkdown>{markdown}</ReactMarkdown>);
            
            requestAnimationFrame(() => {
              resolve(wrapper);
            });
          });
        };

        if ((slide.type === 'section' && slide.content) || slide.type === 'content') {
           const contentMarkdown = slide.content || '';
           const isTwoColumn = slide.type === 'section' && slide.subheadings && slide.subheadings.length > 0;
           const contentWidthClass = isTwoColumn 
             ? "w-full md:w-1/2 px-8 sm:px-12 py-8" 
             : "w-full max-w-2xl mx-auto";

           const contentWrapper = document.createElement('div');
           contentWrapper.className = contentWidthClass;
           sandbox.appendChild(contentWrapper);
           sandbox.innerHTML = ''; 
           sandbox.appendChild(contentWrapper);

           const wrapper = await renderToNodes(contentMarkdown);
           const children = Array.from(wrapper.children) as HTMLElement[];
           
           if (children.length === 0) {
             newSlides.push({ ...slide, index: currentGlobalIndex++ });
             continue;
           }

           const groups: { header?: HTMLElement, nodes: HTMLElement[] }[] = [];
           let currentGroup: { header?: HTMLElement, nodes: HTMLElement[] } = { nodes: [] };
           
           children.forEach(child => {
             const tagName = child.tagName.toLowerCase();
             if (tagName === 'h3' || tagName === 'h4') {
               if (currentGroup.nodes.length > 0) {
                 groups.push(currentGroup);
               }
               currentGroup = { header: child, nodes: [child] };
             } else {
               currentGroup.nodes.push(child);
             }
           });
           if (currentGroup.nodes.length > 0) groups.push(currentGroup);

           let currentSlideNodes: ReactNode[] = [];
           let currentSlideHeight = 0;
           let pageIndex = 0;
           
           const simulateTitle = () => {
             const t = document.createElement(slide.type === 'section' ? 'h1' : 'h2');
             if (slide.type === 'section') {
               t.className = "text-3xl sm:text-5xl font-semibold tracking-[0.15em] uppercase leading-tight mb-6 text-black dark:text-white";
             } else {
               t.className = "text-2xl sm:text-3xl font-semibold tracking-tight text-black dark:text-white";
             }
             t.textContent = slide.title;
             contentWrapper.appendChild(t);
             const h = t.offsetHeight; 
             const style = window.getComputedStyle(t);
             const margin = parseFloat(style.marginBottom || '0') + parseFloat(style.marginTop || '0');
             contentWrapper.removeChild(t);
             return h + margin;
           };

           const titleSpace = simulateTitle();
           let spaceLeft = sandbox.clientHeight - titleSpace;
           
           const flushSlide = () => {
             if (currentSlideNodes.length > 0) {
                newSlides.push({
                  ...slide,
                  id: `${slide.id}-part-${pageIndex}`,
                  index: currentGlobalIndex++,
                  title: slide.title, 
                  customContent: <>{currentSlideNodes}</>,
                  subheadings: pageIndex === 0 ? slide.subheadings : [],
                  type: slide.type
                });
                pageIndex++;
                currentSlideNodes = [];
                currentSlideHeight = 0;
                spaceLeft = sandbox.clientHeight - titleSpace;
             }
           };

           for (const group of groups) {
             const groupContainer = document.createElement('div');
             groupContainer.className = measureClass;
             group.nodes.forEach(node => groupContainer.appendChild(node.cloneNode(true)));
             contentWrapper.appendChild(groupContainer);
             const groupHeight = groupContainer.offsetHeight;
             contentWrapper.removeChild(groupContainer);

             if (currentSlideHeight + groupHeight <= spaceLeft) {
               const groupHtml = group.nodes.map(n => n.outerHTML).join('');
               currentSlideNodes.push(
                 <div key={`group-${currentGlobalIndex}-${currentSlideNodes.length}`} className={outputClass} dangerouslySetInnerHTML={{ __html: groupHtml }} />
               );
               currentSlideHeight += groupHeight;
             } else {
               if (group.header && (group.header.tagName === 'H3' || group.header.tagName === 'H4')) {
                 flushSlide();
                 
                 if (groupHeight > spaceLeft) {
                    for (const node of group.nodes) {
                        const nodeContainer = document.createElement('div');
                        nodeContainer.className = measureClass;
                        nodeContainer.appendChild(node.cloneNode(true));
                        contentWrapper.appendChild(nodeContainer);
                        const nodeHeight = nodeContainer.offsetHeight;
                        contentWrapper.removeChild(nodeContainer);

                        if (currentSlideHeight + nodeHeight <= spaceLeft) {
                             currentSlideNodes.push(
                                 <div key={`node-${currentGlobalIndex}-${currentSlideNodes.length}`} className={outputClass} dangerouslySetInnerHTML={{ __html: node.outerHTML }} />
                             );
                             currentSlideHeight += nodeHeight;
                        } else {
                            flushSlide();
                            currentSlideNodes.push(
                                 <div key={`node-${currentGlobalIndex}-${currentSlideNodes.length}`} className={outputClass} dangerouslySetInnerHTML={{ __html: node.outerHTML }} />
                            );
                            currentSlideHeight += nodeHeight;
                        }
                    }
                 } else {
                     const groupHtml = group.nodes.map(n => n.outerHTML).join('');
                     currentSlideNodes.push(
                       <div key={`group-${currentGlobalIndex}-${currentSlideNodes.length}`} className={outputClass} dangerouslySetInnerHTML={{ __html: groupHtml }} />
                     );
                     currentSlideHeight += groupHeight;
                 }
               } else {
                 for (const node of group.nodes) {
                     const nodeContainer = document.createElement('div');
                     nodeContainer.className = measureClass;
                     nodeContainer.appendChild(node.cloneNode(true));
                     contentWrapper.appendChild(nodeContainer);
                     const nodeHeight = nodeContainer.offsetHeight;
                     contentWrapper.removeChild(nodeContainer);
                     
                     if (currentSlideHeight + nodeHeight <= spaceLeft) {
                         currentSlideNodes.push(
                            <div key={`node-${currentGlobalIndex}-${currentSlideNodes.length}`} className={outputClass} dangerouslySetInnerHTML={{ __html: node.outerHTML }} />
                         );
                         currentSlideHeight += nodeHeight;
                     } else {
                         flushSlide();
                         currentSlideNodes.push(
                            <div key={`node-${currentGlobalIndex}-${currentSlideNodes.length}`} className={outputClass} dangerouslySetInnerHTML={{ __html: node.outerHTML }} />
                         );
                         currentSlideHeight += nodeHeight;
                     }
                 }
               }
             }
           }
           
           flushSlide();

        } else {
          newSlides.push({ ...slide, index: currentGlobalIndex++ });
        }
      }

      document.body.removeChild(sandbox);
      setProcessedSlides(newSlides);
      setIsMeasuring(false);
    };

    measureAndSplit();
  }, [initialSlides]);

  return { processedSlides, isMeasuring, containerRef };
}