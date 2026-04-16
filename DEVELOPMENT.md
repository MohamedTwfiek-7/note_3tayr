# Development Guide: Investigation Board

This document outlines the architecture, design patterns, and extension points for developers working on the Investigation Board application.

## Architecture Overview

### High-Level Design

```
┌─────────────────────────────────────────────────┐
│           React Component Tree                  │
│  (Next.js Pages, Layouts, Components)          │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│        React Context + useReducer               │
│  (BoardContext - Global State Management)       │
│  • Action Dispatchers                           │
│  • Memoized Selectors                           │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│           Custom Hooks Layer                    │
│  • useBoardState (main state access)            │
│  • useTheme (theme toggle & persistence)        │
│  • useSearch (cross-board search)               │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│        Utilities & Storage Layer                │
│  • lib/storage.ts (localStorage wrapper)        │
│  • lib/utils.ts (export/import, formatting)     │
│  • lib/constants.ts (config values)             │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│       Browser APIs & External Libraries         │
│  • localStorage (persistence)                   │
│  • React Flow (canvas rendering)                │
│  • date-fns (date formatting)                   │
└─────────────────────────────────────────────────┘
```

### Data Flow

```
User Interaction
      │
      ▼
Component Handler (onClick, onChange, etc.)
      │
      ▼
Dispatch Action to useReducer
      │
      ▼
Reducer Updates State (immutably)
      │
      ▼
Auto-save to localStorage (debounced 500ms)
      │
      ▼
useSelector Triggers Re-render
      │
      ▼
Components Receive New Props
      │
      ▼
UI Updates (React reconciliation)
```

## State Management Deep Dive

### BoardContext Structure

```typescript
interface AppState {
  boards: Board[];
  currentBoardId: string | null;
  connections: Connection[];
  canvasState: CanvasState;
  // Auto-saves to localStorage when changed
}

interface Board {
  id: string;
  title: string;
  description: string;
  notes: Note[];
  createdAt: number;
  updatedAt: number;
}

interface Note {
  id: string;
  boardId: string;
  title: string;
  content: string;
  position: Position;
  createdAt: number;
  updatedAt: number;
}

interface Connection {
  id: string;
  sourceNoteId: string;
  targetNoteId: string;
  createdAt: number;
}

interface CanvasState {
  zoom: number;
  panX: number;
  panY: number;
  selectedNoteId: string | null;
}
```

### Reducer Actions

```typescript
type BoardAction = 
  | { type: 'CREATE_BOARD'; payload: Omit<Board, 'id' | 'notes' | 'createdAt' | 'updatedAt'> }
  | { type: 'UPDATE_BOARD'; payload: { id: string; updates: Partial<Board> } }
  | { type: 'DELETE_BOARD'; payload: string } // boardId
  | { type: 'ADD_NOTE'; payload: Note }
  | { type: 'UPDATE_NOTE'; payload: { id: string; updates: Partial<Note> } }
  | { type: 'DELETE_NOTE'; payload: string } // noteId
  | { type: 'UPDATE_NOTE_POSITION'; payload: { noteId: string; position: Position } }
  | { type: 'ADD_CONNECTION'; payload: Connection }
  | { type: 'DELETE_CONNECTION'; payload: string } // connectionId
  | { type: 'UPDATE_CANVAS_STATE'; payload: Partial<CanvasState> }
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'IMPORT_BOARD'; payload: Board }
  | { type: 'SET_CURRENT_BOARD'; payload: string | null };
```

### Memoized Selectors Pattern

```typescript
// In useBoardState hook
const selectCurrentBoard = useCallback(
  (state: AppState) => state.boards.find(b => b.id === state.currentBoardId),
  []
);

const currentBoard = useMemo(
  () => selectCurrentBoard(state),
  [state, selectCurrentBoard]
);
```

**Why Memoization?**
- Prevents unnecessary re-renders of subscribed components
- Stable object references across renders
- Performance optimization for large datasets

## Component Patterns

### 1. Page Components (Next.js Routes)

```typescript
// app/page.tsx - Home/List View
export default function Home() {
  const { boards } = useBoardState();
  // Renders BoardList with all boards
}

// app/(boards)/[boardId]/page.tsx - Board View
export default function BoardPage({ params }: { params: { boardId: string } }) {
  const { currentBoard, updateNotePosition } = useBoardState();
  // Renders BoardCanvas with interactive notes
}
```

**Pattern**: No local state, uses context selector hook

### 2. Form Components

```typescript
// components/BoardList/CreateBoardForm.tsx
export default function CreateBoardForm({ onSuccess }: FormProps) {
  const [title, setTitle] = useState('');
  const { createBoard } = useBoardState();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    createBoard({ title, description });
    onSuccess?.();
  };
}
```

**Pattern**: Local component state for form fields, dispatch action on submit, call callback on success

### 3. Display Components

```typescript
// components/Canvas/NoteCard.tsx
export default function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  // Pure presentation component
  // No hooks except for styling/animation
}
```

**Pattern**: Receive data via props, emit events via callbacks, pure rendering logic

### 4. Container Components

```typescript
// components/Canvas/NoteEditor.tsx
export default function NoteEditor({ noteId, isOpen, onClose }: ModalProps) {
  const { notes, updateNote } = useBoardState();
  const note = notes.find(n => n.id === noteId);
  
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <CreateNoteForm note={note} onSuccess={onClose} />
    </Modal>
  );
}
```

**Pattern**: Container reads state, passes data to presentational form, handles callbacks

### 5. Canvas/Interactive Components

```typescript
// components/Canvas/BoardCanvas.tsx
export default function BoardCanvas() {
  const { currentBoard, updateNotePosition, updateCanvasState } = useBoardState();
  
  const handleNodeDrag = useCallback((e: Node, data: XYPosition) => {
    updateNotePosition(e.id, data);
  }, [updateNotePosition]);
  
  return (
    <ReactFlow 
      nodes={nodes}
      edges={edges}
      onNodesChange={handleNodesChange}
      // React Flow integration
    />
  );
}
```

**Pattern**: Wraps external library (React Flow), adapts callbacks to dispatch actions

## Extending the Application

### Adding a New Feature

#### Step 1: Define Types

```typescript
// lib/types.ts - Add new interface
interface Tag {
  id: string;
  boardId: string;
  name: string;
  color: string;
}
```

#### Step 2: Add Reducer Actions

```typescript
// lib/BoardContext.tsx
type BoardAction = 
  | /* existing actions */
  | { type: 'CREATE_TAG'; payload: Tag }
  | { type: 'DELETE_TAG'; payload: string };

// In reducer
case 'CREATE_TAG':
  return {
    ...state,
    tags: [...state.tags, action.payload]
  };
```

#### Step 3: Create Utility Functions (if needed)

```typescript
// lib/utils.ts
export function findTagsByBoard(tags: Tag[], boardId: string): Tag[] {
  return tags.filter(t => t.boardId === boardId);
}
```

#### Step 4: Add Hook Methods

```typescript
// lib/hooks/useBoardState.ts
export function useBoardState() {
  const { state, dispatch } = useContext(BoardContext);
  
  const createTag = useCallback((tag: Tag) => {
    dispatch({ type: 'CREATE_TAG', payload: tag });
  }, [dispatch]);
  
  return { ..., createTag };
}
```

#### Step 5: Create Components

```typescript
// components/Tags/TagManager.tsx
export default function TagManager() {
  const { createTag } = useBoardState();
  const [tagName, setTagName] = useState('');
  
  const handleCreate = () => {
    createTag({
      id: generateUUID(),
      boardId: /* current board */,
      name: tagName,
      color: '#FFD700'
    });
  };
}
```

#### Step 6: Integrate into Pages

```typescript
// app/(boards)/[boardId]/page.tsx
export default function BoardPage() {
  return (
    <>
      <BoardCanvas />
      <TagManager /> {/* New feature */}
    </>
  );
}
```

#### Step 7: Update Export/Import (if applicable)

```typescript
// lib/utils.ts - exportBoardAsJSON
export function exportBoardAsJSON(board: Board): string {
  // Include tags in export
  return JSON.stringify({
    board,
    tags: /* associated tags */
  });
}
```

### Common Extension Points

1. **Add New Note Metadata**
   - Add field to Note interface
   - Update reducer to handle new field
   - Update NoteCard component to display
   - Update CreateNoteForm to accept input

2. **Add Canvas Drawing Tools**
   - Import canvas library (e.g., react-canvas)
   - Add to BoardCanvas component
   - Update CanvasState to track drawing data
   - Persist drawing data in board export

3. **Add Search Filtering**
   - Extend useSearch hook with filter parameters
   - Create SearchBox component with filter UI
   - Update search utility functions
   - Integrate into BoardList

4. **Add Connection Visualization**
   - Create ConnectionLine component
   - Update BoardCanvas to render edges (React Flow)
   - Add UI to create/delete connections
   - Implement connection indicators in NoteCard

5. **Add Board Templates**
   - Create template constants
   - Add TemplateSelector component
   - Create board from template action
   - Pre-populate with template notes/connections

## Performance Optimization Strategies

### 1. Memoization

```typescript
// Memoize expensive selectors
const selectNotesByBoard = useCallback(
  (state: AppState, boardId: string) => 
    state.notes.filter(n => n.boardId === boardId),
  []
);

const notes = useMemo(
  () => selectNotesByBoard(state, currentBoardId),
  [state, currentBoardId, selectNotesByBoard]
);
```

### 2. Debouncing

```typescript
// In storage.ts - Debounce auto-save
const debouncedSave = debounce((state: AppState) => {
  localStorage.setItem('state', JSON.stringify(state));
}, 500);

useEffect(() => {
  debouncedSave(state);
}, [state, debouncedSave]);
```

### 3. Virtualization (for large lists)

```typescript
// Use react-window for 50+ items
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={notes.length}
  itemSize={80}
>
  {({ index, style }) => (
    <NoteCard style={style} note={notes[index]} />
  )}
</FixedSizeList>
```

### 4. Code Splitting

```typescript
// Dynamic imports for heavy components
const BoardCanvas = dynamic(() => import('./BoardCanvas'), {
  loading: () => <div>Loading canvas...</div>,
  ssr: false
});
```

## Testing Patterns

**Note**: Per constitution, NO automated tests. Use manual testing patterns:

### Manual Testing Checklist Pattern

```typescript
/* MANUAL TEST CHECKLIST - Phase X

1. Feature: Board Deletion
   - [ ] Create 3 boards
   - [ ] Delete middle board
   - [ ] Verify others unaffected
   - [ ] Verify persisted after refresh
   - [ ] Verify keyboard-accessible

2. Feature: Note Positioning
   - [ ] Drag note 10 times
   - [ ] Verify positions persist
   - [ ] Test on mobile (320px)
   - [ ] Test on tablet (768px)
*/
```

## Debugging Techniques

### 1. Check localStorage State

```javascript
// In browser console
JSON.parse(localStorage.getItem('investigation_board_app_state'))
// Returns entire app state
```

### 2. Monitor State Changes

```typescript
// Add console.log in reducer
const boardReducer = (state: AppState, action: BoardAction) => {
  console.log('Dispatch:', action.type, action.payload);
  // Handle action
};
```

### 3. Performance Monitoring

```javascript
// In browser console
performance.mark('note-drag-start');
// ... perform action
performance.mark('note-drag-end');
performance.measure('note-drag', 'note-drag-start', 'note-drag-end');
performance.getEntriesByName('note-drag')[0].duration // milliseconds
```

### 4. React DevTools Profiler

1. Install React DevTools browser extension
2. Go to "Profiler" tab
3. Record interaction
4. Analyze which components re-render
5. Identify unnecessary re-renders

## Code Organization Principles

1. **Single Responsibility**: Each file has one job
2. **DRY (Don't Repeat Yourself)**: Extract duplicated logic to utils
3. **Type Safety**: Full TypeScript coverage, strict mode
4. **Immutability**: Never mutate state directly in reducer
5. **Accessibility**: WCAG AA compliance for all new components
6. **Performance**: Memoize expensive calculations

## File Naming Conventions

- **Components**: PascalCase (`NoteCard.tsx`)
- **Hooks**: Prefix with `use` (`useBoardState.ts`)
- **Types**: PascalCase in `types.ts` file
- **Utils**: camelCase (`formatDate.ts` or in `utils.ts`)
- **Constants**: UPPER_SNAKE_CASE in `constants.ts`
- **Styles**: Inline Tailwind or `[name].module.css`

## Dependency Management

### Current Dependencies

- `next`: Framework
- `react` / `react-dom`: UI library
- `typescript`: Type checking
- `tailwindcss`: Styling
- `reactflow`: Canvas visualization
- `date-fns`: Date formatting

### Adding New Dependencies

```bash
# Add package
npm install package-name

# Update tsconfig if needed
# Add type definitions if no @types
npm install --save-dev @types/package-name
```

**Avoid**:
- Large state management libraries (use Context + useReducer)
- Animation libraries (use CSS or Framer Motion if necessary)
- Heavy UI component libraries (hand-code with Tailwind)

## Browser Support

Target browsers for compatibility:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern mobile browsers

**Check for compatibility**:
- caniuse.com for web APIs
- Test on actual devices if possible
- Use DevTools device emulation

## Deployment Considerations

### Build

```bash
npm run build
```

Outputs optimized Next.js build in `.next/` directory.

### Environment Variables

Create `.env.local` for sensitive values (not committed):

```
NEXT_PUBLIC_API_URL=...
```

### Performance

- Static generation where possible
- Image optimization with Next.js Image component
- CSS minification (Tailwind handles)
- JavaScript minification (Next.js handles)

## Future Roadmap

High-value features for v2:

1. **Cloud Sync**: Firebase/Supabase integration
2. **Collaboration**: Real-time multi-user editing
3. **Advanced Features**: Timeline view, image support, templates
4. **Mobile App**: React Native version
5. **Keyboard Shortcuts Editor**: Customizable hotkeys
6. **Plugin System**: Extensible architecture

---

**Last Updated**: 2024-01-XX
**Version**: 1.0.0 MVP
**Maintainers**: Development Team
