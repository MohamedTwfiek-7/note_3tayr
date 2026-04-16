# Research: Investigation Board Implementation

**Date**: 2026-04-16  
**Phase**: 0 - Unknown Resolution  
**Output**: Resolved decisions to inform Phase 1 design

---

## 1. Canvas Library Selection

**Unknown Resolved**: Which canvas/rendering library best fits this feature?

**Decision**: **React Flow**

**Rationale**:
- Optimized for node-based graphs with connection lines (core requirement)
- Built-in zoom/pan controls (FR-014, FR-015)
- React component integration (plays well with Next.js + React 19)
- Active maintenance and good documentation
- Reasonable bundle size (~40-50KB gzipped, acceptable given importance to core UX)
- Smooth drag-drop performance with minimal configuration

**Alternatives Considered**:
- **Konva.js**: Lower-level canvas control, excellent performance for many shapes, but more boilerplate for connection lines and requires custom zoom/pan logic
- **D3.js**: Powerful but overkill for this use case; larger bundle size (~60KB+); steeper learning curve
- **Vanilla Canvas API**: Maximum control but requires extensive custom code for drag, zoom, pan, line rendering; high risk of performance issues

**Trade-off**: React Flow adds a dependency (violates minimal dependencies principle minimally) but saves 20+ hours of custom canvas code and ensures better performance/accessibility out-of-the-box.

---

## 2. Handwritten Font Strategy

**Unknown Resolved**: How to source handwritten fonts efficiently?

**Decision**: **Google Fonts API with variable font fallback**

**Rationale**:
- Google Fonts provides free, optimized font files with multiple weights
- Variable fonts reduce file count (single file supports multiple weights)
- Recommend font: "Caveat" or "Indie Flower" (both handwritten, <30KB each)
- Strategy: Load font-display: swap to avoid FOUT (Flash of Unstyled Text)
- Fallback to system handwriting fonts if network unavailable

**Implementation**:
```css
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');

.handwritten {
  font-family: 'Caveat', cursive;
}
```

**Risk Mitigation**: Handwritten fonts may reduce readability at small sizes; use font-size: 16px+ for notes and 18px+ for board titles.

---

## 3. State Management Architecture

**Unknown Resolved**: How much state complexity justifies external state management?

**Decision**: **React Context + useReducer (no external library)**

**Rationale**:
- Feature scope: Single board canvas + board list (not overly complex)
- Redux/Zustand would add dependencies (violates minimal dependencies)
- React Context is built-in; useReducer provides action-based state updates
- Sufficient for: 100-1000 notes, multiple boards, cross-board connections
- Performance: Will use React.memo and useMemo to optimize re-renders

**Architecture**:
```
BoardProvider (Context)
├── useBoardState() → dispatch(actions)
│   ├── action: CREATE_BOARD
│   ├── action: ADD_NOTE
│   ├── action: UPDATE_NOTE_POSITION
│   ├── action: ADD_CONNECTION
│   └── ...
└── Memoized selector hooks (useBoardById, getNotesByBoardId, etc.)
```

**Alternative Rejected**: Zustand would add 1 external dep; Context is sufficient for MVP.

---

## 4. LocalStorage Persistence & Debounce

**Unknown Resolved**: What's the optimal debounce strategy for auto-save?

**Decision**: **Batch all changes per board with 500ms debounce**

**Rationale**:
- Single debounce timer per board ensures atomic saves (all or nothing)
- 500ms debounce strikes balance: responsive saves (under 1 second) without excessive writes
- LocalStorage writes are blocking; fewer writes = better UI responsiveness
- Strategy: debounce entire board object, not individual field changes

**Implementation Sketch**:
```typescript
// In useBoardState hook
useEffect(() => {
  const timer = setTimeout(() => {
    saveToLocalStorage(currentBoard);
  }, 500);
  
  return () => clearTimeout(timer);
}, [currentBoard]);
```

**Data Integrity**: If browser crashes, user loses changes from last 500ms only (acceptable trade-off).

---

## 5. Mobile Canvas Interaction

**Unknown Resolved**: How to unify mouse, touch, and pen interactions?

**Decision**: **Use Pointer Events API (unified event handling)**

**Rationale**:
- Pointer Events API abstracts mouse, touch, and pen into single interface (pointerdown, pointermove, pointerup)
- Modern browser support (all targets: Chrome, Firefox, Safari 13+, Edge)
- Simpler than maintaining separate touch/mouse handlers
- Pinch zoom on mobile: Use touch-action: none and track multi-touch pointers
- Pan on mobile: drag canvas background (same as desktop)

**Keyboard Shortcuts for Mobile**:
- Zoom: +/- buttons in UI (no keyboard available on mobile)
- Pan: arrow key fallback (if external keyboard connected)

---

## 6. Date Formatting with date-fns

**Unknown Resolved**: How to handle date/timestamp formatting consistently?

**Decision**: **date-fns library for all date operations**

**Rationale**:
- Lightweight (2-3KB tree-shaken), modular import
- Consistent API across locales
- Replaces Date.toLocaleDateString() for reliability
- Format strategy: "MMM d, yyyy HH:mm" for timestamps (e.g., "Apr 16, 2026 14:30")
- Store internally as ISO strings in LocalStorage; format only for display

**Usage**:
```typescript
import { format } from 'date-fns';
const displayDate = format(new Date(), 'MMM d, yyyy HH:mm');
```

---

## 7. Tailwind CSS @theme for Dark/Light Mode

**Unknown Resolved**: How to manage theme colors efficiently with Tailwind 4?

**Decision**: **Tailwind CSS @theme in globals.css**

**Rationale**:
- Tailwind 4 @theme feature allows semantic color definitions
- Separates theme logic from component styles
- Single source of truth for colors (dark/light palette)
- Runtime theme switching via class attribute on <html> or via CSS variables

**Implementation**:
```css
@theme {
  --color-bg-light: #ffffff;
  --color-bg-dark: #1f2937;
  --color-text-light: #111827;
  --color-text-dark: #f3f4f6;
  --color-accent: #ef4444; /* red for connections */
}

html.dark {
  @apply bg-[color:var(--color-bg-dark)] text-[color:var(--color-text-dark)];
}
```

---

## Summary of Decisions

| Unknown | Decision | Risk Level | Notes |
|---------|----------|-----------|-------|
| Canvas Library | React Flow | LOW | Tested choice, active maintenance |
| Fonts | Google Fonts + Caveat | LOW | Fallback to system fonts available |
| State Management | React Context + useReducer | MEDIUM | Sufficient for MVP; can migrate if needed |
| Persistence | Batch debounce (500ms) | LOW | Acceptable data loss window |
| Mobile Interaction | Pointer Events API | LOW | Modern standard, good browser support |
| Date Formatting | date-fns | LOW | Lightweight, reliable |
| Theming | Tailwind @theme | LOW | Built-in, performant |

**Phase 0 Complete**: All technical decisions documented; ready for Phase 1 design.

