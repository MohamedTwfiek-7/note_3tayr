# Quickstart: Investigation Board Development

**Date**: 2026-04-16  
**Audience**: Developers implementing the Investigation Board feature  
**Duration**: 30-45 minutes to get running

---

## Prerequisites

- Node.js 18+ (check: `node --version`)
- npm 9+ (check: `npm --version`)
- Git with feature branch: `001-investigation-board`
- Code editor: VS Code recommended

---

## Project Setup

### 1. Install Dependencies

```bash
cd c:\Next\ js\Next\ JS\note_3tayr
npm install
```

**Expected packages** (from package.json):
- next 16.2.2
- react 19.2.4
- react-dom 19.2.4
- tailwindcss 4
- @tailwindcss/postcss 4
- typescript 5
- eslint 9
- date-fns (NEW - add with: `npm install date-fns`)
- react-flow-renderer (NEW - canvas library; add with: `npm install reactflow`)

**Important**: After adding new packages, update package.json and commit.

### 2. Start Development Server

```bash
npm run dev
```

Expected output:
```
> ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

Navigate to http://localhost:3000 in your browser.

### 3. Verify Tailwind CSS & TypeScript

Create test file: `app/test.tsx`

```typescript
export default function TestPage() {
  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-r from-blue-500 to-purple-600">
      <h1 className="text-white text-4xl font-bold">Investigation Board</h1>
    </div>
  );
}
```

Verify:
- Tailwind styles apply (colorful gradient)
- TypeScript compiles without errors
- Hot reload works (edit text, saves instantly)

---

## Project Structure Overview

```
app/                           # Next.js App Router pages
├── layout.tsx                 # Root layout with theme provider
├── page.tsx                   # Home page (board list)
├── globals.css                # Global styles + Tailwind config
└── (boards)/
    ├── [boardId]/page.tsx     # Individual board view
    └── layout.tsx

lib/
├── types.ts                   # TypeScript interfaces
├── storage.ts                 # LocalStorage wrapper
├── constants.ts               # Colors, fonts, keyboard shortcuts
└── hooks/
    ├── useBoardState.ts       # Main state hook
    ├── useTheme.ts            # Theme switching
    └── useSearch.ts           # Search functionality

components/                    # React components
├── BoardCanvas/               # Canvas rendering
├── NoteCard/                  # Individual notes
├── UI/                        # Theme, search, export
└── Navigation/                # Header, breadcrumbs
```

**Key directories to create**:
```bash
mkdir -p app/\(boards\)
mkdir -p lib/hooks
mkdir -p components/{BoardCanvas,NoteCard,UI,Navigation}
```

---

## Core Hooks & State Management

### useBoardState Hook

**Location**: `lib/hooks/useBoardState.ts`

**Purpose**: Global state management for all boards, notes, connections

**Interface**:

```typescript
interface UseBoardStateReturn {
  boards: Board[];
  currentBoard: Board | null;
  
  // Board actions
  createBoard: (title: string, description: string) => void;
  deleteBoard: (boardId: string) => void;
  updateBoard: (boardId: string, updates: Partial<Board>) => void;
  
  // Note actions
  addNote: (boardId: string, note: Partial<Note>) => void;
  updateNote: (noteId: string, updates: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  
  // Connection actions
  addConnection: (sourceId: string, targetId: string) => void;
  deleteConnection: (connectionId: string) => void;
}
```

**Implementation sketch**:

```typescript
// lib/hooks/useBoardState.ts

import { useContext, useReducer, useEffect } from 'react';
import { BoardContext } from '@/lib/BoardContext';

export function useBoardState() {
  const [state, dispatch] = useReducer(boardReducer, initialState);
  
  // Auto-save to LocalStorage with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('investigationBoardData', JSON.stringify(state));
    }, 500);
    
    return () => clearTimeout(timer);
  }, [state]);
  
  return {
    boards: state.boards,
    currentBoard: state.boards.find(b => b.id === state.currentBoardId),
    
    createBoard: (title, description) => {
      dispatch({ type: 'CREATE_BOARD', payload: { title, description } });
    },
    // ... other actions
  };
}
```

### useTheme Hook

**Location**: `lib/hooks/useTheme.ts`

**Purpose**: Manage dark/light theme preference

**Interface**:

```typescript
interface UseThemeReturn {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}
```

**Implementation**:

```typescript
export function useTheme(): UseThemeReturn {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('userPreference');
    if (stored) {
      const pref = JSON.parse(stored);
      setTheme(pref.theme);
      applyThemeClass(pref.theme);
    }
  }, []);
  
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    applyThemeClass(newTheme);
    localStorage.setItem('userPreference', JSON.stringify({ theme: newTheme }));
  };
  
  return { theme, toggleTheme };
}

function applyThemeClass(theme: string) {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}
```

---

## Tailwind CSS @theme Configuration

**File**: `app/globals.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@theme {
  --color-bg-light: #ffffff;
  --color-bg-dark: #1f2937;
  --color-text-light: #111827;
  --color-text-dark: #f3f4f6;
  --color-accent-red: #ef4444;
  --color-accent-yellow: #fef3c7;
  --color-border-light: #e5e7eb;
  --color-border-dark: #374151;
}

html {
  @apply bg-white text-slate-900;
}

html.dark {
  @apply bg-slate-900 text-slate-50;
}

/* Handwritten font for board/note titles */
.font-handwritten {
  font-family: 'Caveat', cursive;
}

/* Connection line color */
.connection-line {
  stroke: var(--color-accent-red);
  stroke-width: 2px;
}
```

---

## Date Formatting with date-fns

**Common patterns**:

```typescript
import { format, formatDistance, parseISO } from 'date-fns';

// Format timestamp for display
const displayDate = format(new Date(note.createdAt), 'MMM d, yyyy HH:mm');
// Output: "Apr 16, 2026 14:30"

// Relative time ("2 hours ago")
const relative = formatDistance(parseISO(note.createdAt), new Date(), { addSuffix: true });
// Output: "about 2 hours ago"

// ISO string storage (don't use timestamps)
const now = new Date();
const isoString = now.toISOString();
// Store in DB/localStorage: "2026-04-16T14:30:00.000Z"
```

---

## LocalStorage API Usage

**Module**: `lib/storage.ts`

```typescript
// lib/storage.ts

export function saveAppState(state: AppState) {
  try {
    const json = JSON.stringify(state);
    localStorage.setItem('investigationBoardData', json);
    console.log('[SAVE] AppState persisted');
  } catch (error) {
    console.error('[SAVE ERROR]', error);
    if (error.name === 'QuotaExceededError') {
      alert('Storage full. Export your boards to free space.');
    }
  }
}

export function loadAppState(): AppState {
  try {
    const stored = localStorage.getItem('investigationBoardData');
    if (!stored) return getDefaultAppState();
    return JSON.parse(stored);
  } catch (error) {
    console.error('[LOAD ERROR]', error);
    return getDefaultAppState();
  }
}

function getDefaultAppState(): AppState {
  return {
    appVersion: '1.0.0',
    boards: [],
    userPreference: { theme: 'light' },
    lastSyncTime: new Date().toISOString(),
  };
}
```

---

## React Flow Canvas Setup

**Installation**: `npm install reactflow`

**Basic Board Canvas component**:

```typescript
// components/Canvas/BoardCanvas.tsx

import React from 'react';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';

export function BoardCanvas({ board, onNoteMove, onConnectionCreate }) {
  const nodes = board.notes.map(note => ({
    id: note.id,
    data: { label: note.title },
    position: note.position,
    draggable: true,
  }));
  
  const edges = board.connections.map(conn => ({
    id: conn.id,
    source: conn.sourceNoteId,
    target: conn.targetNoteId,
    animated: true,
    style: { stroke: '#ef4444', strokeWidth: 2 },
  }));
  
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodeDragStop={(event, node) => onNoteMove(node.id, node.position)}
    >
      <Background />
      <Controls />
      <MiniMap />
    </ReactFlow>
  );
}
```

---

## Keyboard Shortcuts & Accessibility

**Constants**: `lib/constants.ts`

```typescript
export const KEYBOARD_SHORTCUTS = {
  ZOOM_IN: 'Ctrl++', // or Cmd++
  ZOOM_OUT: 'Ctrl+-', // or Cmd+-
  RESET_ZOOM: 'Ctrl+0', // or Cmd+0
  PAN_UP: 'ArrowUp (+ Space)',
  PAN_DOWN: 'ArrowDown (+ Space)',
  PAN_LEFT: 'ArrowLeft (+ Space)',
  PAN_RIGHT: 'ArrowRight (+ Space)',
  SELECT_NOTE: 'Tab',
  DELETE: 'Delete',
  ESCAPE: 'Escape (cancel)',
  TOGGLE_THEME: 'Ctrl+Shift+D',
};

export const THEME_COLORS = {
  light: {
    bg: '#ffffff',
    text: '#111827',
    accent: '#ef4444',
    border: '#e5e7eb',
  },
  dark: {
    bg: '#1f2937',
    text: '#f3f4f6',
    accent: '#ef4444',
    border: '#374151',
  },
};
```

---

## Testing & Verification

### Manual Testing Checklist

Before submitting a PR:

1. **Create Board**: Can create, edit title/description, persist
2. **Add Note**: Can add, edit, delete; dates format correctly
3. **Drag Notes**: Smooth animations, position persists
4. **Connect Notes**: Red line appears, updates when notes move
5. **Search**: Find notes across boards
6. **Export**: JSON and CSV downloads work
7. **Import**: JSON import restores data
8. **Theme**: Toggle light/dark, persists on reload
9. **Keyboard**: Tab navigate, arrow keys work, Delete removes items
10. **Mobile**: Responsive on 320px width; pinch zoom works

### No Automated Tests

Per constitution: Zero unit/integration/e2e tests. Manual testing + code review only.

### Code Review Focus

- [ ] ESLint passes (0 errors/warnings)
- [ ] TypeScript compiles without errors
- [ ] Keyboard navigation complete
- [ ] Accessibility: Focus indicators visible
- [ ] Responsive design: Works on mobile/tablet/desktop
- [ ] No console errors or warnings
- [ ] Clean Code principle: Descriptive names, small functions
- [ ] Minimal Dependencies: No unnecessary packages added

---

## Running ESLint

```bash
npm run lint
```

Fix issues:
```bash
npm run lint -- --fix
```

---

## Build & Deployment Preview

```bash
npm run build
npm start
```

---

## Next Steps

1. Create types.ts with all TypeScript interfaces (Board, Note, Connection, etc.)
2. Implement useBoardState hook with React Context
3. Build BoardCanvas component with React Flow
4. Create NoteCard component with drag support
5. Add theme toggle with useTheme hook
6. Implement search functionality
7. Add export/import features
8. Manual testing across all user stories
9. Code review and refinement

---

## Useful Resources

- **Next.js 16**: https://nextjs.org/docs
- **React 19**: https://react.dev
- **Tailwind CSS 4**: https://tailwindcss.com/docs
- **React Flow**: https://reactflow.dev
- **date-fns**: https://date-fns.org
- **WCAG AA Accessibility**: https://www.w3.org/WAI/WCAG21/quickref/

---

## Questions or Issues?

Refer to:
- `specs/001-investigation-board/spec.md` - Feature requirements
- `specs/001-investigation-board/data-model.md` - Entity schemas
- `specs/001-investigation-board/contracts/` - Component & API contracts
- ESLint config in project for code standards

