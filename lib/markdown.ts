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

  // 1. Strip YAML Frontmatter
  let cleanMarkdown = markdown.trim();
  if (cleanMarkdown.startsWith('---')) {
    const nextDash = cleanMarkdown.indexOf('---', 3);
    if (nextDash !== -1) {
      cleanMarkdown = cleanMarkdown.substring(nextDash + 3).trim();
    }
  }

  const sections: Section[] = [];
  const lines = cleanMarkdown.split('\n');
  const isRtl = isHebrew(fileName);
  const presentationTitle = formatTitleFromFileName(fileName);

  const preambleLines: string[] = [];
  let currentSection: Section | null = null;
  let currentSubsection: { title: string; content: string[] } | null = null;
  let foundFirstHeader = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('# ')) {
      foundFirstHeader = true;
      currentSection = {
        title: line.replace('# ', '').trim(),
        content: [],
        subsections: [],
      };
      sections.push(currentSection);
      currentSubsection = null;
    } else if (line.startsWith('## ')) {
      foundFirstHeader = true;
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
    } else {
      if (!foundFirstHeader) {
        preambleLines.push(line);
      } else if (currentSubsection) {
        currentSubsection.content.push(line);
      } else if (currentSection) {
        currentSection.content.push(line);
      }
    }
  }

  const slides: Slide[] = [];
  let currentSlideIndex = 0;
  const preamble = preambleLines.join('\n').trim();

  // 1. Always add the Title Slide
  slides.push({
    id: 'title',
    type: 'title',
    title: presentationTitle,
    index: currentSlideIndex++,
    isRtl,
  });

  // 2. Add Preamble Slide if it exists
  if (preamble) {
    slides.push({
      id: 'preamble-section',
      type: 'section',
      title: presentationTitle,
      content: preamble,
      subheadings: [],
      index: currentSlideIndex++,
      isRtl,
    });
  }

  // 3. Generate Slides from Sections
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
