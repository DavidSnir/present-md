# Home Page Specifications

## 1. Split-Screen Layout
* **Left Half (Navigation):** Contains the primary menu items arranged vertically. The menu is horizontally centered within this half.
* **Right Half (Content):** Displays dynamic content based on the active selection. The content is horizontally centered within this half.
* **Separation:** A subtle vertical divider separates the two halves.

## 2. Navigation & Interaction
* **Menu Items:** `Upload`, `Browse`, and `Account`.
* **Keyboard Control:** Navigation is controlled via **ArrowUp**, **ArrowDown**, **Home** (jump to first), and **End** (jump to last) keys.
* **Indicator:** A single, **stationary terminal-style arrow (`>`)** is positioned at the vertical center. Menu titles scroll behind this stationary indicator.
* **Active State:** The selected item is at `opacity-100` and full scale, while inactive items are at `opacity-30` and slightly scaled down.

## 3. Animation & Transitions
* **Fluid Motion:** Transitioning between headings features a high-end, seamless "ease-out" animation.
* **Dynamic Scrolling:** The menu titles automatically scroll vertically so that the active heading always aligns perfectly with the stationary terminal indicator at the viewport's vertical center.

## 4. Content Area
* **Dynamic Display:** The right side updates its view based on the active navigation item.
* **Content Area Styling:** The entire right section is consistently shaded **zinc-300** (dark mode: **zinc-900**) across all navigation items.
* **Upload View Interaction:** The entire right half acts as a **drop zone** for Markdown files when "Upload" is active. On drag-over, the background remains a consistent **zinc-300** (dark: **zinc-900**).
* **Content Label:** A centered **DROP FILE** label (or the active section name) is displayed. On drag-over, the label scales up and shifts to full opacity, but the text remains constant.
* **Waiting List Integration:** For "Browse" and "Account" sections, a minimalist "Sign up to waiting list" component is displayed. It includes a monochromatic email input and a terminal-style button, following the project's industrial/minimalist aesthetic.
* **Error Handling:** If a non-Markdown file is dropped, a **"Thats not an .md file"** message in **metallic red** slides in gracefully beneath the label. This message is absolutely positioned and tightly spaced, ensuring the main label remains stationary.
* **Aesthetic:** Features a consistent, high-end centered interface with a subtle radial dot background.
