export type SlideType = 'title' | 'section' | 'content';

export interface Slide {
  id: string;
  type: SlideType;
  title: string;
  subheadings?: string[];
  content?: string;
  index: number;
  isRtl?: boolean;
}

interface Section {
  title: string;
  content: string[];
  subsections: {
    title: string;
    content: string[];
  }[];
}

function isHebrew(text: string): boolean {
  return /[\u0590-\u05FF]/.test(text);
}

function formatTitleFromFileName(fileName: string): string {
  const nameWithoutExt = fileName.replace(/\.md$/, '');
  
  if (isHebrew(nameWithoutExt)) {
    return nameWithoutExt;
  }

  return nameWithoutExt
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function parseMarkdownToSlides(markdown: string, fileName: string): Slide[] {
  if (!markdown || markdown.trim().startsWith('<!DOCTYPE html>')) {
    console.error('Invalid markdown content received');
    return [{
      id: 'error',
      type: 'title',
      title: 'Error Loading Presentation',
      index: 0
    }];
  }

  const sections: Section[] = [];
  const lines = markdown.split('\n');
  const isRtl = isHebrew(fileName);

  let currentSection: Section | null = null;
  let currentSubsection: { title: string; content: string[] } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('# ')) {
      currentSection = {
        title: line.replace('# ', '').trim(),
        content: [],
        subsections: [],
      };
      sections.push(currentSection);
      currentSubsection = null;
    } else if (line.startsWith('## ')) {
      if (!currentSection) {
        // Handle cases where H2 appears before any H1
        currentSection = {
          title: 'Introduction',
          content: [],
          subsections: [],
        };
        sections.push(currentSection);
      }
      currentSubsection = {
        title: line.replace('## ', '').trim(),
        content: [],
      };
      currentSection.subsections.push(currentSubsection);
    } else if (currentSubsection) {
      currentSubsection.content.push(line);
    } else if (currentSection) {
      currentSection.content.push(line);
    }
  }

  const slides: Slide[] = [];
  let currentSlideIndex = 0;

  // 1. Title Slide
  slides.push({
    id: 'title',
    type: 'title',
    title: formatTitleFromFileName(fileName),
    index: currentSlideIndex++,
    isRtl,
  });

  // 2. Generate Slides from Sections
  for (const section of sections) {
    // Section Slide (H1)
    slides.push({
      id: `section-${currentSlideIndex}`,
      type: 'section',
      title: section.title,
      content: section.content.join('\n').trim(),
      subheadings: section.subsections.map(s => s.title),
      index: currentSlideIndex++,
      isRtl,
    });

    // Content Slides (H2)
    for (const subsection of section.subsections) {
      slides.push({
        id: `content-${currentSlideIndex}`,
        type: 'content',
        title: subsection.title,
        content: subsection.content.join('\n').trim(),
        index: currentSlideIndex++,
        isRtl,
      });
    }
  }

  return slides;
}
