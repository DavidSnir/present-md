# present-md

## Project Overview

**present-md** is a professional platform designed to transform Markdown (`.md`) files into high-end, aesthetically pleasing presentations. It focuses on visual delivery and professional sharing of ideas written in Markdown.

### Objective
To create a system where a user can upload a Markdown file into a pre-defined design template, which then automatically generates a presentation based on the configurations specified within the file.

## Tech Stack

*   **Framework:** [Next.js](https://nextjs.org/) 15+ (App Router)
*   **Library:** [React](https://react.dev/) 19+
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/) 4
*   **Markdown Parsing:** `react-markdown`
*   **Language:** [TypeScript](https://www.typescriptlang.org/) 5

## Implementation Architecture

The application follows a modular architecture centered around a data-driven presentation engine.

### 1. Markdown Parsing (`lib/markdown.ts`)
The core parsing logic transforms standard Markdown into a structured `Slide` array.
*   **Slide Types:**
    *   `title`: Automatically generated from the file name.
    *   `section`: Derived from `# H1` headers. Displays the title, optional content, and a list of its sub-sections.
    *   `content`: Derived from `## H2` headers. Focuses on specific topics with detailed markdown content.
*   **Logic:** It scans the markdown file, grouping content under `H1` and `H2` tags to create a logical flow for the presentation.

### 2. Presentation Engine (`components/PresentationEngine.tsx`)
A state-managed wrapper that handles the lifecycle of the presentation.
*   **Navigation:** Supports keyboard (ArrowRight, Space, ArrowLeft) and interactive progress bar clicks.
*   **Progress UI:** A sophisticated progress bar at the bottom with:
    *   Interactive markers for each slide.
    *   Visual differentiation between section markers and content markers.
    *   Hover tooltips showing slide titles.
    *   Animated progress line indicating the current position.
*   **State:** Uses a single `currentSlideIndex` to control the active view.

### 3. Slide Rendering (`components/SlideRenderer.tsx`)
The visual layer responsible for the "high-end" aesthetic.
*   **Aesthetics:** Uses a minimalist, centered design with generous whitespace and high-contrast typography (Geist font).
*   **Transitions:** Implements smooth CSS animations (`animate-in fade-in duration-700`) for slide changes.
*   **Markdown Support:** Uses `react-markdown` with `prose` classes to ensure all markdown elements (lists, bold, code, etc.) are styled according to the project's design guide.

### 4. Data Flow (`app/page.tsx`)
The root page acts as the orchestrator:
1.  Fetches the markdown file (currently `public/example-presentation.md`).
2.  Parses it into `Slide` objects via `parseMarkdownToSlides`.
3.  Injects the slides into the `PresentationEngine`.

## Building and Running

### Prerequisites
*   Node.js
*   npm

### Development Scripts

```bash
# Run the development server
npm run dev

# Build for production
npm run build

# Start the production server
npm run start

# Lint the codebase
npm run lint
```

## Development Conventions

*   **Styling & Design:** For ANY styling or design work, you MUST read the `DESIGN_GUIDE.md` file at the start of the task. It is the single source of truth for visual standards. Any design modifications or additions MUST be updated in the `DESIGN_GUIDE.md` to maintain consistency.
*   **Consistency:** Strictly adheres to the `DESIGN_GUIDE.md` for spacing, typography, colors, and layout patterns.
