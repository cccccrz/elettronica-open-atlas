# Contributing · Elettronica Atlas

[简体中文](CONTRIBUTING.md) | **English**

Elettronica is a public, offline-readable knowledge atlas for electronic engineering learners. Improvements to knowledge, textbook-style explanations, visuals, worked examples, interactive demonstrations and usability are welcome. Our goal is genuine understanding, connections between concepts, and sound mathematical or engineering judgment, not article count.

## 1. Knowledge architecture and ownership

- Organize the tree by subject → field → numbered chapter → numbered section → smaller numbered headings when necessary. Use disciplinary structure and prerequisites rather than academic degree, school, examination, or personal learning progress.
- Every knowledge point uses a single, stable, canonical ID and one authoritative explanation across the site. Cross-disciplinary aliases and prerequisite links point to the original concept. Add application-specific emphasis or examples without duplicating core text. Keep existing deep links when renaming; do not generate a new ID simply because a title changes.
- Prioritize existing taxonomy and knowledge candidates. Explain why adding or adjusting a node is necessary, its prerequisites, how it differs from nearby concepts, and where it is related. Do not double count. The planned taxonomy is an optional contribution roadmap, not a list of completed lessons.
- Public reading mode displays only accepted, reviewed content. Unbuilt nodes, internal development states, and progress labels do not occupy the reading area. The full roadmap remains in taxonomy data and the optional contribution roadmap. Chapters are read continuously rather than split into isolated knowledge cards. Add smaller headings only for concepts that need them.

## 2. Content, sources, and typography

No unified code/content license has been declared. Public access does not grant additional rights to reproduce, modify, or redistribute material. Until maintainers clarify licensing and contribution authorization, third-party copyrighted assets or code must not enter the official repository; questions and proposals may be discussed first.

- Refer to authoritative textbooks, university syllabi, formal standards, or reliable openly accessible academic material. Explain sources in the PR (title, author, edition, chapter, or course and URL), assumptions, and key conclusions. Reorganize explanations in your own words. Diagrams, derivations and worked examples should be original. Third-party assets require a clear compatible open license, with author, source, license and modifications credited. Do not use material with uncertain licensing. Do not merely paraphrase source text or copy paid resources.
- Do not submit private learning records, identity/account/contact details, private course materials, teacher files, internal project mappings, original exam papers or unauthorized answers, conversation screenshots, credentials, or other non-public data. Use only general disciplinary knowledge, original examples, and references that can lawfully be made public. Inspect source, comments, image metadata and Git history before submitting.
- Lesson headings use meaningful Chinese topics, such as “02.02 最短剩余时间”. If needed, use “02.02.01 …” for a smaller heading. At the first formal definition, give the standard English term in parentheses after the Chinese term and bold only that first important Chinese term. Avoid repeated emphasis, English headings before Chinese body text, or mechanical template headings such as “Definition and intuition”.
- Explain in a natural learning sequence: a phenomenon or essential visual, definition/symbols and intuition, key formulas and assumptions, derivation, worked examples, and likely misconceptions. Length and depth depend on the subject and difficulty; do not prescribe identical headings, word counts, or numbers of diagrams for every knowledge point.
- Use proper mathematical typesetting for variables, subscripts, superscripts, vectors, matrices, inline and display formulas (bundled KaTeX → MathML; in JSON/JS strings use inline `\\(...\\)`, display `\\[...\\]`). Interactive parameters, formulas, output and axis labels must also be clear and consistent. Define symbols first; units, signs, normalization and assumptions must agree throughout. Split long formulas equivalently rather than masking overflow or shrinking text until unreadable. Normal acceptance must show no raw TeX or fallback messages.
- Create static or interactive diagrams when they genuinely explain a concept. Coordinates, units, color meanings, time scales and data must match formulas. Interactivity must update actual computations, not just play decorative animation, and must have sensible defaults and boundary states.
- Worked examples should be original problems in the relevant section, with complete solutions and necessary derivation. Solutions are collapsed by default; examples are not listed in the sidebar. Include distinct examples or engineering applications when useful rather than padding.
- Chapters on practical programming, concurrency and synchronization, inter-process communication, operating system usage and similar practical subjects should end with an original runnable code example aligned with the text, with meaningful comments, instructions, environment, verifiable output, and explanation of key steps. Execute it with a real compiler or interpreter and verify APIs, errors and boundary conditions. Existing applicable chapters are being supplemented in batches. Do not mechanically require code in pure mathematics or theory where it is inappropriate. Render code as plain text, outside formula processing and the outline. Long lines may scroll inside the code block only; the narrow page must not overflow horizontally.

## 3. Page and implementation conventions

This static site supports offline learning by opening `index.html` directly in a browser, with no external CDN, account or online service. Follow current data structures, math components and visual styles; prefer reusable native Web components. Explicitly document reasons and licensing for new dependencies.

- Keep tree rows fully clickable, expand/collapse, search, active location, smaller heading anchors, and keyboard navigation functional. Fixed sidebar controls must not scroll with the long tree; the tree scrolls independently. Reading width adapts when the sidebar is collapsed. Existing home, overview, chapter deep links and cross-disciplinary links must not break.
- One continuous page per chapter, without a duplicate chapter outline. Navigation to sections and smaller headings must scroll precisely without unnecessarily rebuilding content, resetting interactive parameters, or revealing solutions.
- Test actual desktop and mobile layouts, focusing on 320/390px mobile widths, 1024/1440/1920px desktop widths, open/collapsed sidebar and long content. A passing code test or simulated DOM alone does not demonstrate good usability.

## 4. Contribution steps (Fork / Pull Request)

For collaboration among AI agents and people, read the [collaboration workflow (Chinese)](docs/collaboration.md) and use the [PR template (Chinese)](.github/PULL_REQUEST_TEMPLATE.md).

1. Inspect existing chapters, aliases and issues. Choose a clear, verifiable scope. Discuss broad architecture changes in an issue before doing duplicate work.
2. Fork the repository, create a clearly named branch, preserve existing material, and make the smallest independent change. Do not push an unreviewed version directly to the public site.
3. Run the provided static/data checks locally and open the real webpage to verify the change. Attach screenshots or test evidence as needed. Do not make unrelated home-page, outline-style or other lesson changes while editing a knowledge point.
4. Open a pull request listing canonical IDs, scope, references and licenses, learning objectives, changes, verification evidence, known issues and untested platforms. For multiple knowledge points, report acceptance separately for each ID; overall counts are not a substitute.
5. Maintainers independently review and return issues for correction and retesting. Only after all applicable acceptance gates pass can work be marked complete; maintainers then decide whether to merge and publish. A PR does not imply automatic acceptance or immediate publication.

## 5. PR / QA checklist

- [ ] **Content correctness:** Independently verify definitions, symbols, formulas, assumptions, derivations and solution results. Recalculate numerical results, boundaries and counterexamples. Diagrams must agree with methods. References and licensing must be clear.
- [ ] **Engineering code examples (when applicable):** Runnable chapter-end code with comments, explanations and expected output; actual compilation/execution commands, environment and results. Independently check correctness, applicability limits, plain-text display and code-block-only scrolling on narrow screens. Explain why code is not applicable when relevant.
- [ ] **Learning experience:** Readers can understand concepts and conditions rather than merely find formulas. Logical hierarchy, Chinese headings, first-use English glosses and bolding are correct. Figures and interaction illustrate real relationships, and solutions are collapsed by default.
- [ ] **Function:** Navigation, search, within-chapter and cross-disciplinary links, keyboard controls, parameter updates, and solution expansion work. Refreshing deep links works; stable IDs are preserved and aliases do not duplicate content.
- [ ] **Visuals:** Verify at least one desktop and mobile size. Math has no truncation, overlap, full-page or local horizontal overflow, and fixed controls do not obscure chapter reading.
- [ ] **Privacy and copyright:** No personal information, unauthorized materials, secrets, external tracking, or non-public source files. Assets and dependencies comply with licensing requirements.
- [ ] **Regression and evidence:** Preserve previous explanations, existing interactions, accepted pages and public links. Verify counts of new and planned knowledge points. Record actual browsers, widths, test commands and unverified portions; retest after fixes. A normal release has no page-script errors, raw math fallback, or external network dependency.

Documentation, test success, and correctness are necessary, but learning experience is independently assessed. Quality takes priority over speed and quantity.
