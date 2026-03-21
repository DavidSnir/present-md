# Design Template Specifications

This document outlines the visual and structural requirements for the `present-md` platform.

## 1. Layout & Spacing
- **Centering:** All presentation content must be perfectly centered both horizontally and vertically on the screen.
- **Margins:** Implementation must feature generous white space (margins) from the top, bottom, and sides to evoke a high-end, gallery-like feel.
- **Background:** The interface features a clean, minimalist background (`bg-[#fafafa]` in light mode, `bg-zinc-950` in dark mode) without decorative patterns or blobs to ensure maximum focus on the content.
- **Presentation Stage:** The centered presentation content is displayed directly on the background, maintaining a seamless and open aesthetic.

## 2. Heading Definitions
The following elements are treated as **Primary Headings**:
- **File Name** (Root title)
- **H1 Tags** (# Section)
- **H2 Tags** (## Sub-section/Content Slide)

## 3. Slide Hierarchy
The conversion engine must generate slides based on the following logic:

### Title Slide
- The **File Name** is allocated its own dedicated opening slide.

### Section Slides (H1)
- Each `H1` heading triggers a standalone slide.
- **Layout:** The slide features a vertical stack. The **H1 Title** sits at the top, spanning the full width of the presentation stage. Below it, a **Split View** contains introductory content on one side and a Table of Contents (H2 headings) on the other.
- **Typography:** 
  - H1 Titles are displayed in uppercase with pronounced tracking (letter-spacing) for an elegant, architectural feel.
  - H2 sub-headings in the table of contents use `text-lg` with uppercase styling.
- **Content:** This slide may optionally include introductory text directly under the `H1` title (within the split view), styled in a refined, minimalist manner using `prose-lg`.
- **Table of Contents:** If `H2` sub-headings exist, they are presented as a **bulleted list** using subtle, small square markers in a light zinc color.
- **Vertical Divider:** The two halves of the split view are separated by a **fixed-height vertical divider** (`h-32`) **only if both introductory content and subheadings are present**. If either is missing, the slide collapses to a single-column layout without a divider. The divider is styled in a subtle zinc with low opacity (`opacity-20`).

### Content Slides (H2)
- Each `H2` heading triggers its own slide.
- This slide contains all content following the `H2` until the next primary heading.
- Full Markdown styling (lists, bold, italic, code blocks, etc.) must be maintained.

## 4. Navigation Mechanism
- **Pillar Navigation:** A series of standalone vertical markers (pillars) at the bottom of the screen, with no connecting horizontal line.
- **Visual Hierarchy:** 
  - **Primary Markers (Title, H1):** Pillars (`h-4`).
  - **Secondary Markers (H2):** Shorter pillars (`h-3`).
  - **Baseline:** All markers are aligned to the same bottom baseline.
- **Pillar Styling:** Markers are thin (`2px` width) with fully rounded ends (`rounded-full`).
- **Progress Tracking:** 
  - **Active Slide:** Maintains its original height based on type (`h-4` or `h-3`) and uses high-contrast styling (`zinc-900` in light mode, `zinc-100` in dark mode).
  - **Past Slides:** Medium-contrast (`zinc-400` / `zinc-600`).
  - **Future Slides:** Low-contrast (`zinc-200` / `zinc-800`).
- **Interactivity:** Clicking a pillar jumps the user to that slide. Tooltips appear on hover showing slide titles in `10px` uppercase tracking-widest text.
- **Presentation Info Bar:** Located below the pillars, a metadata row displaying:
  - **Title:** The presentation title (from the root title slide) on the left (LTR) or right (RTL).
  - **Slide Counter:** A mono-spaced counter (`01 / 10`) on the right (LTR) or left (RTL).
  - **Styling:** `text-[10px]` uppercase, `tracking-[0.2em]`, using `zinc-400` / `zinc-600`.

## 5. Typography & Aesthetics
- **Minimalist Palette:** A strict, clean Black & White color scheme.
- **Alignment:** All primary headings (Title Slide, H1, H2) must be left-aligned within the presentation stage by default.
- **RTL Support:**
  - **Activation:** RTL mode is automatically activated if the `.md` file name contains Hebrew characters.
  - **Alignment:** In RTL mode, all text alignment (headings and content) shifts to the right (container-level `text-center` with specific overrides).
  - **Typography:** The entire presentation platform uses the **Inter** font family for all languages (including Hebrew/RTL) to maintain a clean, high-end, and consistent professional aesthetic.
  - **Navigation:** The keyboard navigation and progress info bar (title vs counter) must be swapped/reversed in RTL mode to match the reading direction. The pillars themselves remain in a fixed order for visual consistency with the metadata layout.
- **Typography Details:**
  - **Title Slide:** `text-4xl sm:text-6xl`, `font-semibold`, `tracking-[0.2em]`, uppercase.
  - **Section (H1):** `text-3xl sm:text-5xl`, `font-semibold`, `tracking-widest`, uppercase.
- **Section Spacing:** Section slides use compact vertical spacing (`space-y-6`) to maintain a tight relationship between the title and its content.
  - **TOC Items:** `text-lg`, `font-medium`, uppercase, `zinc-500`.
  - **Content (H2):** `text-2xl sm:text-3xl`, `font-semibold`.
  - **Body Content:** Use `prose-lg` with `prose-zinc` for high legibility while maintaining a sleek, minimalist look.
  - **Dividers:** Vertical dividers in split section slides use a fixed-height (`h-32`) subtle line.

## 6. View Tasks
  A task is constarced like the following: - [status] task name📅 due-date (YYYY-MM-DD) ✅ done-date (YYYY-MM-DD)
    Status types:
    1. '- [ ]' - todo
    2. '- [x]' - done
    3. '- [/]' - in progrees
  view the tasks status but not the tasks due and done date (if existed)