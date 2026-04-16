@AGENTS.md

# Agent Context: Investigation Board Feature

**Feature**: Detective investigation corkboard with notes, visual connections, theming, and data persistence  
**Technology Stack**: Next.js 16.2.2, React 19.2.4, Tailwind CSS 4, React Flow, date-fns, localStorage  
**Last Updated**: 2026-04-16  
**Constitution**: No testing, Clean Code, Simple UX, Responsive Design, Minimal Dependencies

---

## Core Patterns & Decision Log

### 1. React Flow for Canvas

**Decision**: Use React Flow library for node-graph visualization

**Why**:
- Optimized for canvas rendering (millions of nodes, efficient re-renders)
- Built-in zoom/pan controls with keyboard shortcuts
- React integration (no DOM manipulation needed)
- Active maintenance, clear docs

**Bundle Impact**: ~50KB gzipped (acceptable per minimal dependencies principle)

**Usage Pattern**:

```typescript
import ReactFlow, { Background, Controls } from 'reactflow';

export function BoardCanvas() {
  const nodes = notes.map(note => ({
    id: note.id,
    data: { label: note.title },
    position: note.position,
    draggable: true,
  }));
  
  const edges = connections.map(conn => ({
    id: conn.id,
    source: conn.sourceNoteId,
    target: conn.targetNoteId,
    style: { stroke: '#ef4444' }, // Red connections only
  }));
  
  return (
    <ReactFlow nodes={nodes} edges={edges}>
      <Background />
      <Controls />
    </ReactFlow>
  );
}
```

**Key Constraints**:
- No custom node rendering (use standard nodes for simplicity)
- Connection labels deferred to v2
- MVP: Red connections only (no color coding)

---

### 2. Tailwind CSS @theme for Runtime Theming

**Decision**: Use Tailwind 4's @theme feature for semantic color switching

**Why**:
- No additional theming library (minimal dependencies)
- Performant CSS variable generation
- Works with Tailwind utility classes
- Supports dark mode natively

**Implementation Pattern** (`app/globals.css`):

```css
@theme {
  --color-bg-light: #ffffff;
  --color-bg-dark: #1f2937;
  --color-text-light: #111827;
  --color-text-dark: #f3f4f6;
  --color-accent-red: #ef4444;
}

html {
  @apply bg-white text-slate-900;
}

html.dark {
  @apply bg-slate-900 text-slate-50;
}
```

**Usage in Components**:

```typescript
<div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50">
  {/* Automatically switches on class change */}
</div>
```

**Theme Toggle Implementation**:

```typescript
function toggleTheme() {
  const theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  localStorage.setItem('theme', theme);
}
```

**Performance**: CSS variables computed once per theme switch (~200ms target)

---

### 3. date-fns for Date Formatting

**Decision**: Use date-fns library instead of built-in Date methods

**Why**:
- Consistent formatting across locales
- Lightweight (~2-3KB tree-shaken)
- Immutable date operations (no mutations)
- Active maintenance

**Bundle Impact**: Minimal with tree-shaking

**Common Patterns**:

```typescript
import { format, formatDistance, parseISO } from 'date-fns';

// Display timestamp: "Apr 16, 2026 2:30 PM"
const displayDate = format(parseISO(note.createdAt), 'MMM d, yyyy HH:mm');

// Relative time: "2 hours ago"
const relative = formatDistance(parseISO(note.createdAt), new Date(), { 
  addSuffix: true 
});

// Storage: Always use ISO 8601 strings (NOT timestamps)
const now = new Date();
const isoString = now.toISOString(); // "2026-04-16T14:30:00.000Z"
```

**Format Patterns Used**:
- Timestamps: `MMM d, yyyy HH:mm` (Apr 16, 2026 14:30)
- Dates only: `MMM d, yyyy` (Apr 16, 2026)
- Relative: `formatDistance(..., { addSuffix: true })` (about 2 hours ago)

**Storage Rule**: Always persist ISO 8601 strings (`date.toISOString()`), never raw timestamps

---

### 4. localStorage for Persistence

**Decision**: Use browser localStorage API for all data persistence

**Why**:
- Built-in (no dependencies)
- 5-10MB capacity (sufficient for MVP)
- Simple key-value interface
- Atomic operations

**Pattern** (`lib/storage.ts`):

```typescript
export function saveAppState(state: AppState) {
  try {
    const json = JSON.stringify(state);
    localStorage.setItem('investigationBoardData', json);
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      alert('Storage full. Export your boards.');
    }
  }
}

export function loadAppState(): AppState {
  try {
    const stored = localStorage.getItem('investigationBoardData');
    return stored ? JSON.parse(stored) : getDefaultAppState();
  } catch (error) {
    return getDefaultAppState();
  }
}
```

**Auto-Save Pattern** (500ms debounce):

```typescript
let saveTimer: NodeJS.Timeout | null = null;

function scheduleAutoSave(state: AppState) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveAppState(state);
  }, 500); // Batch writes every 500ms
}

// In reducer or effect:
useEffect(() => {
  scheduleAutoSave(appState);
}, [appState]);
```

**Data Structure** (single key):

```json
{
  "appVersion": "1.0.0",
  "boards": [...],
  "userPreference": { "theme": "light" },
  "lastSyncTime": "2026-04-16T14:30:00.000Z"
}
```

---

### 5. React Context + useReducer for State

**Decision**: Use React Context + useReducer (no Redux, Zustand, etc.)

**Why**:
- Built-in React APIs (no dependencies)
- Sufficient for feature complexity
- Clean action-based updates
- Memoized selectors for performance

**Pattern** (`lib/BoardContext.tsx`):

```typescript
interface BoardContextValue {
  state: AppState;
  dispatch: React.Dispatch<BoardAction>;
}

export const BoardContext = createContext<BoardContextValue>(null!);

export function BoardProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(boardReducer, initialState);
  
  return (
    <BoardContext.Provider value={{ state, dispatch }}>
      {children}
    </BoardContext.Provider>
  );
}

// In components:
function useBoardState() {
  const { state, dispatch } = useContext(BoardContext);
  
  return {
    boards: state.boards,
    currentBoard: state.boards.find(b => b.id === state.currentBoardId),
    
    createBoard: (title, description) => {
      dispatch({ type: 'CREATE_BOARD', payload: { title, description } });
    },
    // ... more actions
  };
}
```

**Reducer Action Types**:

```typescript
type BoardAction = 
  | { type: 'CREATE_BOARD'; payload: { title: string; description: string } }
  | { type: 'DELETE_BOARD'; payload: string }
  | { type: 'ADD_NOTE'; payload: { boardId: string; note: Partial<Note> } }
  | { type: 'UPDATE_NOTE'; payload: { noteId: string; updates: Partial<Note> } }
  | { type: 'DELETE_NOTE'; payload: string }
  | { type: 'ADD_CONNECTION'; payload: { sourceId: string; targetId: string } }
  | { type: 'DELETE_CONNECTION'; payload: string };
```

---

### 6. Pointer Events API for Interactions

**Decision**: Use Pointer Events (not separate mouse/touch handlers)

**Why**:
- Unified API for mouse, touch, pen input
- Modern browser support
- Built-in (no dependencies)
- Simpler than separate event handlers

**Pattern**:

```typescript
function handlePointerDown(e: React.PointerEvent) {
  setIsDragging(true);
  setStartPos({ x: e.clientX, y: e.clientY });
}

function handlePointerMove(e: React.PointerEvent) {
  if (isDragging) {
    const delta = { x: e.clientX - startPos.x, y: e.clientY - startPos.y };
    updateNotePosition(delta);
  }
}

function handlePointerUp() {
  setIsDragging(false);
}

// In JSX:
<div
  onPointerDown={handlePointerDown}
  onPointerMove={handlePointerMove}
  onPointerUp={handlePointerUp}
>
  {/* Content */}
</div>
```

**Multi-touch Support** (pinch zoom):

```typescript
let touchDistance = 0;

function handlePointerDown(e: React.PointerEvent) {
  touches.add(e.pointerId);
}

function handlePointerMove(e: React.PointerEvent) {
  if (touches.size === 2) {
    const newDistance = calculateDistance(activePointers);
    const zoomDelta = newDistance / touchDistance;
    setZoom(zoom * zoomDelta);
    touchDistance = newDistance;
  }
}

function handlePointerUp(e: React.PointerEvent) {
  touches.delete(e.pointerId);
}
```

---

### 7. Keyboard Accessibility

**Decision**: Full WCAG AA keyboard support (not mouse-only)

**Shortcuts**:
- `Ctrl/Cmd +`: Zoom in
- `Ctrl/Cmd -`: Zoom out
- `Ctrl/Cmd 0`: Reset zoom
- `Arrow Keys (+ Space)`: Pan canvas
- `Tab`: Navigate notes
- `Enter/Space`: Activate button
- `Delete`: Remove note/connection
- `Escape`: Cancel/deselect

**Pattern** (`lib/constants.ts`):

```typescript
export const KEYBOARD_SHORTCUTS = {
  ZOOM_IN: 'Ctrl++',
  ZOOM_OUT: 'Ctrl+-',
  RESET_ZOOM: 'Ctrl+0',
  SELECT_NEXT: 'Tab',
  DELETE: 'Delete',
  ESCAPE: 'Escape',
};

// In component:
function handleKeyDown(e: React.KeyboardEvent) {
  if (e.ctrlKey && e.key === '+') {
    e.preventDefault();
    setZoom(zoom * 1.2);
  }
  if (e.key === 'Delete' && selectedNoteId) {
    deleteNote(selectedNoteId);
  }
  if (e.key === 'Escape') {
    setSelectedNoteId(null);
  }
}
```

---

### 8. Handwritten Fonts

**Decision**: Google Fonts + Caveat variable font

**Setup** (`app/globals.css`):

```css
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');

.font-handwritten {
  font-family: 'Caveat', cursive;
}
```

**Usage**:

```tsx
<h3 className="font-handwritten text-2xl font-bold">
  {note.title}
</h3>
```

**Fallback**: System fonts if Google Fonts unavailable

---

## File Structure Best Practice

```
app/
├── layout.tsx              # Root + theme provider
├── page.tsx                # Home (board list)
├── globals.css             # Tailwind + @theme
└── (boards)/
    ├── [boardId]/page.tsx  # Individual board view
    └── layout.tsx

lib/
├── types.ts                # TypeScript interfaces
├── constants.ts            # Colors, shortcuts
├── storage.ts              # localStorage wrapper
├── BoardContext.tsx        # React Context + reducer
└── hooks/
    ├── useBoardState.ts
    ├── useTheme.ts
    └── useSearch.ts

components/
├── BoardCanvas.tsx         # React Flow canvas
├── NoteCard.tsx            # Individual note
├── ThemeToggle.tsx
├── SearchBox.tsx
└── ...
```

---

## Performance Targets

- Zoom response: < 100ms
- Connection creation: < 500ms
- Search: < 1s for 1000 notes
- Theme toggle: < 200ms
- 50-note board: Smooth 60fps rendering

---

## What NOT to Do

❌ Add testing (unit, integration, e2e) - per constitution  
❌ Use Redux, Zustand, MobX - use Context+useReducer  
❌ Add external state libraries beyond React Flow + date-fns + localStorage  
❌ Use styled-components or emotion - use Tailwind only  
❌ Add chart libraries for visualization - use React Flow  
❌ Use Axios or SWR - use fetch for API (if needed)  
❌ Add analytics or tracking libraries  

---

## Related Specs

- Specification: `specs/001-investigation-board/spec.md`
- Data Model: `specs/001-investigation-board/data-model.md`
- LocalStorage Contract: `specs/001-investigation-board/contracts/local-storage.md`
- UI Components Contract: `specs/001-investigation-board/contracts/ui-components.md`
- Quickstart: `specs/001-investigation-board/quickstart.md`

