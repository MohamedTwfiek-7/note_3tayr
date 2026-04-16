<!-- 
SYNC IMPACT REPORT
==================
Version: 1.0.0 (initial ratification)
Date: 2026-04-16

CHANGES:
- 4 Core Principles established: Clean Code, Simple UX, Responsive Design, Minimal Dependencies
- NO TESTING mandate supersedes all guidance (unit, integration, e2e tests prohibited)
- Technology Stack: Next.js 16.2.2, React 19.2.4, Tailwind CSS 4
- Governance structure established with no-testing enforcement

TEMPLATES UPDATED:
✅ plan-template.md - Updated Constitution Check section
✅ spec-template.md - Updated Constitution Check section  
✅ tasks-template.md - Removed testing task examples, added no-testing note
-->

# Note Spec Constitution

Project Constitution for note_3tayr: A Next.js + React + Tailwind web application.

## Core Principles

### I. Clean Code

Code MUST prioritize readability and maintainability. Use descriptive naming, keep functions focused and small, 
maintain consistent formatting per ESLint rules, and avoid unnecessary complexity. Refactor regularly to remove 
duplication and improve clarity. Code reviews MUST verify adherence to cleanliness standards before merge.

**Rationale**: Clean code reduces bugs, accelerates feature development, and ensures long-term project health.

### II. Simple UX

Every interface MUST prioritize user simplicity over feature richness. Minimize cognitive load through clear 
hierarchy, consistent patterns, and intuitive navigation. Remove unnecessary UI elements and options. When in doubt, 
remove it rather than add it. Designs MUST pass accessibility checks (WCAG AA minimum).

**Rationale**: Simple UX increases adoption, reduces support burden, and creates delightful user experiences.

### III. Responsive Design

All UI components and layouts MUST work flawlessly across mobile, tablet, and desktop viewports. Use Tailwind's 
responsive utility classes (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`) to define breakpoints. Every page MUST be tested 
manually on representative devices before release. Mobile-first approach REQUIRED.

**Rationale**: Responsive design ensures feature parity across devices and maximizes addressable user base.

### IV. Minimal Dependencies

Every new dependency MUST justify its inclusion via reduced code complexity or essential functionality. Prefer 
built-in language features and framework capabilities before adding packages. Avoid dependencies with large 
footprints, excessive sub-dependencies, or poor maintenance. Regularly audit and remove unused packages.

**Rationale**: Fewer dependencies reduce bundle size, attack surface, and maintenance burden.

## Technology Stack

- **Framework**: Next.js 16.2.2 (required)
- **UI Library**: React 19.2.4 (required)
- **Styling**: Tailwind CSS 4 (required)
- **Build Tools**: ESLint 9 for code quality
- **Language**: TypeScript 5 (strongly recommended)

All versions MUST match those specified in `package.json`. No deviations without explicit constitutional amendment.

## Testing & Quality Assurance

**NO TESTING. Period.**

This project uses ZERO unit tests, ZERO integration tests, ZERO end-to-end tests. This mandate supersedes any 
other guidance, template, or suggestion. Manual testing and code review MUST substitute for automated test coverage.

Quality assurance relies on:
- ESLint static analysis and code formatting
- TypeScript type safety and compilation checks
- Code review process (peer verification)
- Manual user testing before release
- Responsive design verification across devices

## Governance

**Constitutional Authority**: This constitution supersedes all templates, guidance files, and prior practices.

**Amendment Process**: 
1. All proposed amendments MUST be documented with rationale.
2. Version number MUST increment following semantic versioning (MAJOR.MINOR.PATCH).
3. All dependent templates (plan, spec, tasks) MUST be verified for alignment after amendment.
4. Git commits MUST reference constitutional version in message.

**Compliance Verification**:
- Code review process verifies adherence to Clean Code, Responsive Design, and Minimal Dependencies principles.
- UX review verifies Simple UX principle adherence.
- No-Testing mandate is non-negotiable and overrides all other considerations.
- ESLint configuration enforces code standards; failures MUST be resolved before merge.

**Runtime Guidance**: For day-to-day development decisions, refer to the .specify/templates and CLAUDE.md.

**Version**: 1.0.0 | **Ratified**: 2026-04-16 | **Last Amended**: 2026-04-16
