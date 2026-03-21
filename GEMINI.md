# Present-MD
* A web-based tool for viewing Markdown (.md) files as aesthetic presentations, built with Next.js.

## Core Functionality
* **Markdown Presentation:** Generate presentations directly from uploaded .md files.
* **Presentation Sharing:** Share links to static presentations (Future implementation).
* **Remote Live Sync:** Share a live link where slides are controlled remotely (Future implementation).

## File Structure
1. `./app/page.tsx` – The main orchestrator of the application.
2. `./components/PresentationEngine.tsx` – Handles slide navigation, layout direction (RTL/LTR), and progress bar UI.
3. `./components/SlideRenderer.tsx` – Manages slide design, guided by `./PRESENTATION_ENGINE_DESIGN_GUIDE.md`.
4. `./hooks/useSlideSplitter.tsx` – Automatically splits content into multiple slides when it exceeds the single-slide limit.
5. `./lib/markdown.ts` – Handles the logic for converting .md files into a `slides[]` array.
6. `./components/WaitingList.tsx` - anything realted to waiting list

## Commands
* **Run development server:** `npm run dev`
* **Build for production:** `npm run build`
* **Start production server:** `npm run start`
* **Lint the codebase:** `npm run lint`
* **Run tests:** `npm run test`

## Critical Instructions
Which page your are conrrently working on?
* **Presentation Design:** Any work related to slide aesthetics must follow the guidelines in `./PRESENTATION_ENGINE_DESIGN_GUIDE.md`. This file must be kept updated with any design changes.
* **Home Page Development:** Any work related to the Home Page must follow the guidelines in `./HOME_PAGE_GUIDE.md`. This file must be updated alongside any structural or UI changes in the Home page.