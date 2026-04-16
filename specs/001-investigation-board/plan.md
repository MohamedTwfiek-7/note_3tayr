# Implementation Plan: Investigation Board

**Branch**: `001-investigation-board` | **Date**: 2026-04-16 | **Spec**: [spec.md](spec.md)  
**Input**: Feature specification from `/specs/001-investigation-board/spec.md`

## Summary

A modern detective investigation corkboard application where users create and manage multiple investigation boards with freeform, draggable sticky notes. Notes display with handwritten-style typography and automatically timestamped creation dates. Users visually connect notes with dynamic red lines (including cross-board connections with edge indicators), navigate the canvas through zoom/pan controls, toggle between dark/light themes, search across boards, and export/import boards as JSON or CSV. All data persists to browser local storage with automatic debounced saves. Full keyboard accessibility and WCAG AA compliance required.

## Technical Context

**Language/Version**: Next.js 16.2.2, React 19.2.4, TypeScript 5  
**Primary Dependencies**:
- Tailwind CSS 4 (required) with @theme for theme color management
- date-fns for date/timestamp formatting
- React Flow or Konva for canvas/graph interactions (TBD in Phase 0)
- Google Fonts API for handwritten font loading

**Storage**: Browser LocalStorage API for all data persistence (no backend/database)  
**QA Method**: Manual testing and code review only (NO unit, integration, or e2e tests per constitution)  
**Target Platform**: Web (responsive: mobile 320px+, tablet, desktop; modern browsers with ES6+ support)  
**Project Type**: Web application / SPA (Single Page Application)  
**Performance Goals**:
- Note drag with <100ms visual response (SC-005)
- Connection creation <500ms (SC-004)
- Search across 100 notes <1 second (SC-007)
- Theme toggle <200ms (SC-006)
- Board with 50 notes loads smoothly without lag (SC-002)
- Export/import with 50 notes/connections <2s (SC-011, SC-012)

**Constraints**:
- LocalStorage capacity: ~5-10MB per domain (sufficient for ~1000 notes)
- No external API calls (all processing client-side)
- WCAG AA accessibility compliance required
- Zero automated tests (per constitution)
- Keyboard-navigable interface with visible focus indicators (FR-024 to FR-026)

**Scale/Scope**:
- MVP: Single-user, local-only application
- Expected usage: 1-100 boards, 10-1000 notes per investigation
- No real-time collaboration (deferred to v2)
- Connection labels deferred to v2 (MVP: unlabeled red lines only)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Principle Compliance**:
- [x] **Clean Code**: Component-based structure with descriptive naming; React hooks for state management; ESLint configured in project
- [x] **Simple UX**: Minimal chrome; freeform canvas design mimics physical corkboard; search and export as optional features; no unnecessary UI elements
- [x] **Responsive Design**: Mobile-first Tailwind utilities (sm:, md:, lg:, xl: breakpoints); tested across 320px mobile to desktop; canvas scales with viewport
- [x] **Minimal Dependencies**: Only Tailwind CSS 4 (required), date-fns (lightweight date utility), canvas library (Konva/React Flow to be evaluated for minimal bloat); no duplicate/redundant packages
- [x] **NO TESTING**: Zero test files; manual verification via browser testing and code review

**Technology Stack**:
- [x] Using Next.js 16.2.2 (required)
- [x] Using React 19.2.4 (required)
- [x] Using Tailwind CSS 4 (required) with @theme for theme colors
- [x] Additional: date-fns (date formatting), LocalStorage API (built-in), canvas library TBD
- [x] All dependencies match package.json versions or justified additions

**Gate Status**: ✅ **PASS** - All principles met; stack aligned with constitution

## Project Structure

### Documentation (this feature)

```text
specs/001-investigation-board/
├── spec.md              # Feature specification (COMPLETE)
├── plan.md              # This file (implementation plan)
├── research.md          # Phase 0 output (library/tool research)
├── data-model.md        # Phase 1 output (entity schemas, types)
├── contracts/           # Phase 1 output (interface/component contracts)
│   ├── board-export.md
│   ├── local-storage.md
│   └── ui-components.md
├── quickstart.md        # Phase 1 output (developer onboarding)
└── checklists/
    └── requirements.md  # Quality validation checklist
```

### Source Code (repository root)

```text
app/
├── layout.tsx           # Root layout with theme provider
├── page.tsx             # Home page (board list view)
├── globals.css          # Global styles + Tailwind config
└── (boards)/            # Dynamic route group for board views
    ├── [boardId]/
    │   └── page.tsx     # Board canvas view for specific board
    └── layout.tsx       # Boards layout (navigation, theme toggle)

lib/
├── types.ts             # TypeScript interfaces (Board, Note, Connection, UserPreference)
├── storage.ts           # LocalStorage API wrapper with debounce
├── constants.ts         # Theme colors, handwritten fonts, keyboard shortcuts
├── utils.ts             # Utility functions (export/import, search, date formatting)
└── hooks/
    ├── useBoardState.ts # Main state hook (boards, notes, connections)
    ├── useTheme.ts      # Theme preference hook
    └── useSearch.ts     # Search hook

components/
├── BoardList/
│   ├── BoardList.tsx    # Home page board grid
│   ├── BoardCard.tsx    # Individual board card with preview
│   └── CreateBoardForm.tsx
├── Canvas/
│   ├── BoardCanvas.tsx  # Main canvas container
│   ├── NoteCard.tsx     # Draggable sticky note component
│   ├── ConnectionLine.tsx # Dynamic line between notes
│   └── CanvasControls.tsx # Zoom/pan controls
├── UI/
│   ├── ThemeToggle.tsx  # Dark/light theme switch
│   ├── SearchBox.tsx    # Global search component
│   ├── ExportButton.tsx # Export to JSON/CSV
│   ├── ImportButton.tsx # Import from JSON
│   └── Modal.tsx        # Reusable modal for dialogs
├── Navigation/
│   ├── Header.tsx       # App header with theme toggle, search
│   └── Breadcrumb.tsx   # Navigation breadcrumbs (Board List > Board Name)
└── common/
    ├── Button.tsx       # Styled button with keyboard support
    ├── Input.tsx        # Styled input with focus indicators
    └── Tooltip.tsx      # Keyboard shortcut tooltips
```

**Structure Decision**: Single Next.js application with client-side state management (React Context + hooks). No backend API required (MVP). Component structure mirrors feature domains (Boards, Canvas, UI, Navigation). Utility functions encapsulate LocalStorage, export/import, and date formatting logic for reusability.

## Complexity Tracking

| Aspect | Complexity | Justification |
|--------|-----------|--------------|
| Canvas rendering (drag-drop, connections, zoom/pan) | HIGH | Core feature requiring smooth animations and real-time line updates; justifies canvas library choice |
| Cross-board connections | MEDIUM | Requires bidirectional reference management and navigation between boards; manageable with careful state design |
| Keyboard accessibility | MEDIUM | Full WCAG AA support (Tab, arrows, Enter/Space, Escape) requires accessible component design and focus management |
| LocalStorage persistence with debounce | MEDIUM | Auto-save with debounce (500ms) requires careful timing to avoid excessive writes and data loss |
| Export/import JSON + CSV | LOW | Standard serialization; uses utility functions for transformation |
| Theme switching | LOW | Tailwind CSS @theme with system preference fallback |

---

## Phase 0: Research & Unknowns

**Prerequisites**: None (starting point)

**Unknowns to resolve**:

1. **Canvas Library Selection** (impacts rendering performance, bundle size):
   - Option A: React Flow (focus: node-graph interactions, good for connections)
   - Option B: Konva.js (focus: canvas rendering, better performance for many shapes)
   - Option C: D3.js (powerful but heavier; overkill for this use case)
   - Decision criteria: Bundle size (per Minimal Dependencies), smooth drag performance, connection line rendering, zoom/pan built-in
   - **Recommendation**: React Flow (good balance of features, active maintenance, React integration)

2. **Handwritten Font Sourcing** (performance, licensing):
   - Google Fonts vs. system fonts vs. other CDNs
   - Decision: Use Google Fonts API with fallback; evaluate font-display strategy (font-display: swap for responsive)

3. **State Management Architecture** (complexity vs. overkill):
   - Option A: React Context + useReducer (minimal, no external deps)
   - Option B: Zustand (lightweight, but added dependency)
   - Option C: Redux (overkill for MVP)
   - **Recommendation**: React Context + useReducer (aligns with Minimal Dependencies principle)

4. **LocalStorage Debounce Strategy** (balancing performance and data integrity):
   - Debounce on individual field changes or batch all changes?
   - Decision: Batch all changes per board with 500ms debounce (single save operation per batch)

5. **Mobile Canvas Interaction** (touch vs. mouse vs. pointer events):
   - Support touch gestures for zoom/pan on mobile?
   - Decision: Use pointer events for unified handling (mouse, touch, pen)

**Output**: research.md (to be completed in Phase 0)

---

## Phase 1: Design & Data Model

**Prerequisites**: research.md complete with library selections

### 1.1 Data Model

**Output**: data-model.md with complete type definitions

```typescript
// Sketched entities (full schema in data-model.md):

interface Board {
  id: string; // UUID
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  notes: Note[];
  connections: Connection[];
  canvasState: {
    zoom: number;
    panX: number;
    panY: number;
  };
}

interface Note {
  id: string; // UUID
  boardId: string;
  title: string;
  content: string;
  position: { x: number; y: number };
  createdAt: Date;
  updatedAt: Date;
}

interface Connection {
  id: string; // UUID
  sourceNoteId: string;
  targetNoteId: string;
  sourceBoardId: string;
  targetBoardId: string;
  color: 'red'; // MVP: red only
}

interface UserPreference {
  theme: 'light' | 'dark';
  lastViewedBoardId?: string;
}
```

### 1.2 Contracts / Interfaces

**Output**: contracts/ directory with:

- **board-export.md**: JSON/CSV export schemas and import validation
- **local-storage.md**: LocalStorage API contract (keys, serialization format, version strategy)
- **ui-components.md**: Component prop interfaces and accessibility requirements

### 1.3 Quickstart / Developer Guide

**Output**: quickstart.md with:
- Project setup instructions (next dev, package installation)
- File structure walkthrough
- Key hooks and utilities usage
- Theme customization via Tailwind @theme
- Adding a new board feature walkthrough

### 1.4 Agent Context Update

**Output**: Update `.claude/agents/claude.md` with new technology stack:
- React Flow (canvas library)
- date-fns (date utilities)
- Tailwind CSS @theme (theming)
- LocalStorage API patterns
- Next.js 16 App Router conventions

---

## Next Phase

Once Phase 0 research and Phase 1 design are complete, proceed to `/speckit.tasks` to generate the task breakdown and begin implementation.

**Estimated Tasks**: 50-80 tasks across:
- Setup & infrastructure (5-10)
- Core data model & hooks (8-12)
- Canvas component & interactions (15-20)
- UI components & navigation (10-15)
- Theme system & dark mode (5-8)
- Search & export/import (8-12)
- Keyboard accessibility (5-8)
- Manual testing & refinements (5-10)

