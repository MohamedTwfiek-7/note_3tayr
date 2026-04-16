# Contract: UI Components & Accessibility

**Date**: 2026-04-16  
**Purpose**: Define component interfaces, props, and accessibility requirements (WCAG AA)

---

## Core Components

### 1. BoardCanvas

**Purpose**: Main interactive canvas where notes are displayed and manipulated

**Props**:

```typescript
interface BoardCanvasProps {
  boardId: string;
  notes: Note[];
  connections: Connection[];
  onNotePositionChange: (noteId: string, position: Position) => void;
  onNoteClick: (noteId: string) => void;
  onConnectionCreate?: (sourceId: string, targetId: string) => void;
  onConnectionDelete?: (connectionId: string) => void;
  isReadOnly?: boolean; // Prevent edits if true
}
```

**State**:
- `zoom`: number (0.1 - 5.0)
- `panX`, `panY`: number (canvas offset)
- `selectedNoteId`: string | null
- `isDragging`: boolean

**Keyboard Shortcuts**:
- `Ctrl/Cmd +`: Zoom in (max 5.0)
- `Ctrl/Cmd -`: Zoom out (min 0.1)
- `Ctrl/Cmd 0`: Reset zoom to 1.0
- `Arrow keys` (while holding Space): Pan canvas
- `Escape`: Deselect note, close context menus
- `Delete`: Delete selected note (with confirmation)

**Accessibility (WCAG AA)**:
- Keyboard-navigable: Tab to each note, arrow keys to move focus between notes
- Focus indicators: Visible outline around selected note
- Screen reader labels: Each note announces title and position on focus
- Semantic HTML: Use <div role="application"> for canvas container
- Touch support: Pointer events for mouse/touch/pen input

**Mouse Interactions**:
- Click note: Select (visual feedback)
- Click-drag note: Move to new position (smooth animation)
- Click background: Deselect, drag to pan
- Right-click note: Context menu (create connection, delete, edit)
- Scroll wheel: Zoom in/out around cursor position
- Pinch (mobile): Zoom in/out

**Touch Interactions** (mobile):
- Tap note: Select
- Tap-drag note: Move
- Two-finger pinch: Zoom in/out
- Tap background: Deselect

---

### 2. NoteCard

**Purpose**: Individual draggable sticky note component

**Props**:

```typescript
interface NoteCardProps {
  note: Note;
  isSelected: boolean;
  isDragging?: boolean;
  onDragStart: (e: React.PointerEvent) => void;
  onDragMove: (e: React.PointerEvent) => void;
  onDragEnd: (e: React.PointerEvent) => void;
  onClick: () => void;
  onEdit: (note: Note) => void;
  onDelete: () => void;
  onConnect?: () => void;
}
```

**Rendering**:
- Title: Handwritten font (Caveat, 20px, bold)
- Content: System font (16px, regular)
- Creation date: Formatted with date-fns ("Apr 16, 2026 2:30 PM"), 12px, gray
- Background: Cream/off-white in light mode, dark gray in dark mode
- Border: Subtle shadow, 2px border when selected (red)

**Styling**:
```tailwind
<div class="absolute rounded-lg p-4 bg-yellow-50 dark:bg-slate-700 shadow-md border-2 border-transparent hover:shadow-lg transition-shadow cursor-grab active:cursor-grabbing">
  <h3 class="font-caveat text-xl font-bold mb-2">{note.title}</h3>
  <p class="text-base leading-relaxed mb-2">{note.content}</p>
  <p class="text-xs text-gray-500 dark:text-gray-400">{formattedDate}</p>
</div>
```

**Accessibility**:
- Role: `role="article"`
- Focus indicator: Keyboard Tab navigates between notes
- Title: Announce via aria-label: `{note.title} note, created {date}`
- Keyboard access: Enter/Space to open edit modal, Delete to delete
- Drag handle: Show visual cursor change (grab/grabbing)

---

### 3. ConnectionLine

**Purpose**: Dynamic red line connecting two notes

**Props**:

```typescript
interface ConnectionLineProps {
  sourceNote: Note;
  targetNote: Note;
  isSelected?: boolean;
  isCrossBoardConnection?: boolean; // Shows edge marker if true
  zoom: number;
  panX: number;
  panY: number;
  onClick?: () => void;
  onDelete?: () => void;
}
```

**Rendering**:
- SVG <line> element (red stroke)
- Color: `#ef4444` (red)
- Stroke width: 2px (adjusts for zoom: `2 / zoom`)
- Animated endpoints: Small circles at note centers
- Cross-board indicator: Edge marker if target is on different board (e.g., arrow icon)

**Interaction**:
- Click on line: Select it (visual feedback - thicker stroke, slightly brighter)
- Right-click: Delete with confirmation
- Hover: Show tooltip (if labels added in v2)

**Accessibility**:
- SVG <line role="option">
- Label: aria-label="Connection from [source] to [target]"
- Keyboard: Tab through connections, Delete to remove

---

### 4. ThemeToggle

**Purpose**: Dark/light mode switch

**Props**:

```typescript
interface ThemeToggleProps {
  currentTheme: 'light' | 'dark';
  onChange: (theme: 'light' | 'dark') => void;
}
```

**Rendering**:
- Toggle switch button with sun/moon icons
- Smooth transition animation (<200ms)

**Accessibility**:
- Role: `role="switch"` with `aria-checked={theme === 'dark'}`
- Keyboard: Space/Enter to toggle
- Label: "Dark mode" toggle switch
- Focus indicator: Visible outline

---

### 5. SearchBox

**Purpose**: Global search across all boards and notes

**Props**:

```typescript
interface SearchBoxProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  results?: SearchResult[];
  onResultClick?: (noteId: string, boardId: string) => void;
}

interface SearchResult {
  noteId: string;
  boardId: string;
  boardTitle: string;
  noteTitle: string;
  noteContent: string;
  matchType: 'title' | 'content';
}
```

**Rendering**:
- Input field with search icon
- Dropdown results list (if query non-empty)
- Each result shows: Board > Note title, snippet of matching content

**Keyboard Navigation**:
- Arrow up/down: Navigate results
- Enter: Click highlighted result
- Escape: Close dropdown, clear search

**Accessibility**:
- Role: `<input role="searchbox">`
- Label: `<label htmlFor="search">Search notes</label>`
- Results: `role="listbox"` with `role="option"` items
- Announce result count to screen reader

---

### 6. ExportButton

**Purpose**: Export board as JSON or CSV

**Props**:

```typescript
interface ExportButtonProps {
  boardId: string;
  boardTitle: string;
  board: Board;
  format: 'json' | 'csv'; // User selects format
}
```

**Rendering**:
- Button with dropdown menu: "Export" > [JSON, CSV]
- File download triggered on click

**Keyboard Accessibility**:
- Keyboard: Tab to button, Space/Enter to open dropdown, arrow keys to select format

---

### 7. ImportButton

**Purpose**: Import board from JSON file

**Props**:

```typescript
interface ImportButtonProps {
  onBoardImported: (board: Board) => void;
  onError: (error: string) => void;
}
```

**Rendering**:
- Button: "Import Board from JSON"
- File input dialog on click
- Show validation spinner while loading

**Keyboard Accessibility**:
- Keyboard: Tab to button, Space/Enter to open file dialog
- Screen reader announces: "Import board from JSON file"

---

### 8. Modal / Dialog

**Purpose**: Reusable modal for edit, delete confirmation, etc.

**Props**:

```typescript
interface ModalProps {
  isOpen: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  confirmButton?: { label: string; onClick: () => void };
  cancelButton?: { label: string; onClick: () => void };
}
```

**Accessibility**:
- Role: `role="dialog"` with `aria-labelledby="modal-title"`
- Focus trap: Focus remains within modal until closed
- Keyboard: Escape closes modal, Tab cycles through buttons
- Backdrop: Click to close (or Escape)
- Screen reader: Announces dialog title and purpose

---

## Form Components

### Input / TextArea

**Props**:

```typescript
interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  maxLength?: number;
}
```

**Accessibility**:
- Label associated with input: `<label htmlFor="inputId">`
- Error announced with aria-describedby
- Focus indicator: 2px outline on focus
- Keyboard: Tab navigation, Enter to submit (if in form)

---

## Global Accessibility Requirements

### Focus Management

- **Visible focus indicators**: 2px outline, minimum 2px gap from element
- **Focus order**: Logical tab order (left-to-right, top-to-bottom)
- **Focus trap**: Modals trap focus internally
- **Focus visible**: Only show outline when focus via keyboard (not mouse)

### Color Contrast

- **WCAG AA**: 4.5:1 ratio for normal text, 3:1 for large text (18pt+)
- **Dark mode**: Test contrast in both light and dark themes
- **Connection lines**: Red on light/dark backgrounds must meet 4.5:1

### Keyboard Navigation

- **Tab order**: All interactive elements reachable via Tab
- **Enter/Space**: Activates buttons and toggles
- **Arrow keys**: Navigate lists, options, canvas
- **Escape**: Close modals, menus, deselect
- **Ctrl/Cmd +/-**: Zoom controls

### Screen Reader Support

- **Semantic HTML**: Use `<button>`, `<input>`, `<article>`, not just `<div>`
- **ARIA labels**: Describe dynamic content, icon buttons
- **Live regions**: Announce search results, save status, errors
- **Alt text**: SVG graphics with role and aria-label

### Testing Checklist

- [ ] Keyboard navigation: All features work with keyboard only
- [ ] Screen reader: Test with NVDA (Windows), JAWS, VoiceOver (Mac)
- [ ] Color contrast: Verify 4.5:1 for all text in light and dark modes
- [ ] Focus visible: Outline shows on every focusable element
- [ ] Mobile touch: All interactions work on touchscreen

