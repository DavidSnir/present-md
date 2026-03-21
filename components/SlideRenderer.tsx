'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Slide } from '@/lib/markdown';
import { cn } from '@/lib/utils';

interface SlideRendererProps {
  slide: Slide;
  className?: string;
}

const TaskIcon = ({ status }: { status: 'todo' | 'done' | 'in-progress' }) => {
  switch (status) {
    case 'todo':
      return (
        <div className="w-5 h-5 flex items-center justify-center border-2 border-zinc-300 dark:border-zinc-700 rounded-sm mt-0.5 shrink-0" />
      );
    case 'done':
      return (
        <div className="w-5 h-5 flex items-center justify-center bg-zinc-900 dark:bg-zinc-100 border-2 border-zinc-900 dark:border-zinc-100 rounded-sm mt-0.5 shrink-0">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-white dark:text-black">
            <path d="M20 6L9 17L4 12" />
          </svg>
        </div>
      );
    case 'in-progress':
      return (
        <div className="w-5 h-5 flex items-center justify-center border-2 border-zinc-400 dark:border-zinc-600 rounded-sm mt-0.5 shrink-0 overflow-hidden relative">
          <div className="absolute inset-0 bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-zinc-500 dark:bg-zinc-400" />
        </div>
      );
    default:
      return null;
  }
};

const MarkdownComponents = {
  li: ({ children, ...props }: React.ComponentPropsWithoutRef<'li'> & { checked?: boolean }) => {
    let status: 'todo' | 'done' | 'in-progress' | null = null;

    if (props.checked === true) status = 'done';
    if (props.checked === false) status = 'todo';

    const findInProgress = (nodes: React.ReactNode[]): boolean => {
      return nodes.some(node => {
        if (typeof node === 'string' && node.includes('[/]')) return true;
        if (React.isValidElement(node) && node.props && (node.props as { children?: React.ReactNode }).children) {
          return findInProgress(React.Children.toArray((node.props as { children?: React.ReactNode }).children));
        }
        return false;
      });
    };

    if (findInProgress(React.Children.toArray(children))) {
      status = 'in-progress';
    }

    const filterDates = (nodes: React.ReactNode[]): React.ReactNode[] => {
      return nodes.map((node, index) => {
        if (typeof node === 'string') {
          const cleaned = node
            .replace(/📅\s*\d{4}-\d{2}-\d{2}/g, '')
            .replace(/✅\s*\d{4}-\d{2}-\d{2}/g, '')
            .replace(/\[[ x/]\]/g, '')
            .trim();
          return cleaned || null;
        }
        if (React.isValidElement(node) && node.props) {
          const nodeProps = node.props as { type?: string; children?: React.ReactNode };
          if (node.type === 'input' && nodeProps.type === 'checkbox') return null;
          
          if (nodeProps.children) {
            return React.cloneElement(node as React.ReactElement<{ children?: React.ReactNode }>, {
              key: index,
              children: filterDates(React.Children.toArray(nodeProps.children))
            });
          }
        }
        return node;
      }).filter(Boolean);
    };

    if (status) {
      return (
        <li className="flex items-start gap-3 list-none before:hidden marker:hidden ml-0 pl-0">
          <TaskIcon status={status} />
          <span className="flex-1">{filterDates(React.Children.toArray(children))}</span>
        </li>
      );
    }

    return <li {...props}>{children}</li>;
  }
};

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
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
                    {slide.content}
                  </ReactMarkdown>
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
                      className="text-lg font-medium text-zinc-500 dark:text-zinc-500 uppercase leading-relaxed flex items-center gap-4"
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
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
              {slide.content || ''}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
