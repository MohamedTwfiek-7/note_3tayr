# Data Model: Investigation Board

**Date**: 2026-04-16  
**Phase**: 1 - Design  
**Output**: Complete entity schemas, TypeScript types, and data validation rules

---

## Entity: Board

**Purpose**: Represents an investigation board (like a case file)

### Fields

| Field | Type | Constraints | Description |
|-------|------|-----------|-------------|
| id | string (UUID v4) | NOT NULL, PRIMARY KEY | Unique identifier for the board |
| title | string | NOT NULL, 1-256 chars | Board name (e.g., "Missing Person Case #123") |
| description | string | 0-1000 chars | Optional board details/case notes |
| createdAt | ISO 8601 timestamp | NOT NULL, auto-set | Creation date in UTC |
| updatedAt | ISO 8601 timestamp | NOT NULL, auto-update | Last modification date |
| notes | Note[] | Array, 0-1000 items | Collection of notes on this board |
| connections | Connection[] | Array, 0-5000 items | Collection of connections (within + cross-board) |
| canvasState | CanvasState | Object | Zoom/pan position for the canvas |

### CanvasState Sub-object

| Field | Type | Constraints | Description |
|-------|------|-----------|-------------|
| zoom | number | 0.1 - 5.0, default 1.0 | Zoom level (0.1 = 10%, 5.0 = 500%) |
| panX | number | -∞ to +∞, default 0 | Horizontal pan offset in pixels |
| panY | number | -∞ to +∞, default 0 | Vertical pan offset in pixels |

### Relationships

- Has many **Note** (1:N) - deletion of Board cascades to Notes
- Has many **Connection** (1:N) - deletion of Board cascades to Connections
- Referenced by **UserPreference** (optional) - lastViewedBoardId

### Validation Rules

- Title must be unique per user session (no duplicate titles allowed)
- Description max 1000 characters (enforce in UI input)
- Notes array limited to 1000 items (warn user on approach to limit)
- Connections array limited to 5000 items (warn user; performance degrades >1000)
- canvasState zoom must be between 0.1 and 5.0 (clamp on save)

### TypeScript Schema

```typescript
interface Board {
  id: string; // UUID generated on create
  title: string;
  description: string;
  createdAt: string; // ISO 8601 in UTC
  updatedAt: string; // ISO 8601 in UTC
  notes: Note[]; // Embedded array
  connections: Connection[]; // Embedded array
  canvasState: CanvasState;
}

interface CanvasState {
  zoom: number;
  panX: number;
  panY: number;
}
```

---

## Entity: Note

**Purpose**: Represents a single sticky note/card on a board

### Fields

| Field | Type | Constraints | Description |
|-------|------|-----------|-------------|
| id | string (UUID v4) | NOT NULL, PRIMARY KEY | Unique identifier for the note |
| boardId | string (UUID) | NOT NULL, FOREIGN KEY | Reference to parent Board |
| title | string | 0-256 chars | Note title (typically short, handwritten font) |
| content | string | 0-5000 chars | Note content/body text |
| position | Position | Object, NOT NULL | X, Y coordinates on canvas |
| createdAt | ISO 8601 timestamp | NOT NULL, auto-set | Creation timestamp in UTC |
| updatedAt | ISO 8601 timestamp | NOT NULL, auto-update | Last edit timestamp |

### Position Sub-object

| Field | Type | Constraints | Description |
|-------|------|-----------|-------------|
| x | number | -∞ to +∞, default 100 | Horizontal position on canvas (pixels from left) |
| y | number | -∞ to +∞, default 100 | Vertical position on canvas (pixels from top) |

### Relationships

- Belongs to **Board** (N:1)
- Source or target of **Connection** (N:N) - cascade delete Connections if Note deleted
- Appears in **Connection** endpoints (bidirectional references)

### Validation Rules

- Title and content cannot both be empty (enforce in UI: require at least one)
- Title and content auto-trim whitespace on save
- Title max 256 chars; content max 5000 chars
- Position coordinates must be finite numbers (not Infinity or NaN)
- Notes inherit boardId automatically; cannot change board after creation

### TypeScript Schema

```typescript
interface Note {
  id: string; // UUID generated on create
  boardId: string; // Immutable reference to parent
  title: string;
  content: string;
  position: Position;
  createdAt: string; // ISO 8601 in UTC
  updatedAt: string; // ISO 8601 in UTC
}

interface Position {
  x: number;
  y: number;
}
```

---

## Entity: Connection

**Purpose**: Represents a relationship/link between two notes

### Fields

| Field | Type | Constraints | Description |
|-------|------|-----------|-------------|
| id | string (UUID v4) | NOT NULL, PRIMARY KEY | Unique identifier |
| sourceNoteId | string (UUID) | NOT NULL, FOREIGN KEY | ID of starting note |
| targetNoteId | string (UUID) | NOT NULL, FOREIGN KEY | ID of ending note |
| sourceBoardId | string (UUID) | NOT NULL | Board ID of source note |
| targetBoardId | string (UUID) | NOT NULL | Board ID of target note |
| color | string enum | Fixed: 'red' | Connection line color (MVP: red only) |
| createdAt | ISO 8601 timestamp | NOT NULL, auto-set | Creation timestamp |

### Relationships

- Connects two **Note** entities (N:N)
- References two **Board** entities (for cross-board validation)
- Cascade deleted when either source or target Note is deleted

### Validation Rules

- sourceNoteId ≠ targetNoteId (no self-connections)
- No duplicate connections: only one connection per (sourceNoteId, targetNoteId) pair
- Both notes must exist in their respective boards before connection can be created
- Both boards must exist; if either is deleted, connection cascades
- Color is always 'red' in MVP (no choice); deferred labels/types to v2

### TypeScript Schema

```typescript
interface Connection {
  id: string; // UUID generated on create
  sourceNoteId: string;
  targetNoteId: string;
  sourceBoardId: string;
  targetBoardId: string;
  color: 'red'; // Literal type; only red in MVP
  createdAt: string; // ISO 8601 in UTC
}
```

---

## Entity: UserPreference

**Purpose**: Stores global user settings (theme, UI preferences)

### Fields

| Field | Type | Constraints | Description |
|-------|------|-----------|-------------|
| theme | enum | 'light' \| 'dark', default 'light' | Selected color theme |
| lastViewedBoardId | string (UUID) | Optional | ID of last board user was viewing (for quick resume) |
| searchHistory | string[] | Array of 0-10 strings | Previous search queries (optional enhancement) |

### Relationships

- Singleton per user session (one UserPreference record per browser)
- References **Board** optionally (via lastViewedBoardId)

### Validation Rules

- theme must be exactly 'light' or 'dark'
- lastViewedBoardId must reference existing Board if set (or null)
- searchHistory limited to 10 entries; older entries discarded

### TypeScript Schema

```typescript
interface UserPreference {
  theme: 'light' | 'dark';
  lastViewedBoardId?: string; // Optional
  searchHistory?: string[]; // Optional; future enhancement
}
```

---

## LocalStorage Data Structure

**Key Schema**:

```
boards: Board[] // Serialized JSON array of all boards
userPreference: UserPreference // Serialized JSON object
appVersion: string // For migration handling (e.g., "1.0.0")
```

**Serialization Format**: JSON with ISO 8601 date strings (not timestamps)

**Example LocalStorage Entry**:
```json
{
  "boards": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Missing Person Case #123",
      "description": "Jane Doe, disappeared April 10",
      "createdAt": "2026-04-16T10:30:00Z",
      "updatedAt": "2026-04-16T14:25:00Z",
      "notes": [
        {
          "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
          "boardId": "550e8400-e29b-41d4-a716-446655440000",
          "title": "Witness: John Smith",
          "content": "Saw Jane at coffee shop on morning of 4/10. Wearing blue jacket.",
          "position": { "x": 150, "y": 200 },
          "createdAt": "2026-04-16T11:00:00Z",
          "updatedAt": "2026-04-16T11:00:00Z"
        }
      ],
      "connections": [
        {
          "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
          "sourceNoteId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
          "targetNoteId": "another-note-id",
          "sourceBoardId": "550e8400-e29b-41d4-a716-446655440000",
          "targetBoardId": "550e8400-e29b-41d4-a716-446655440000",
          "color": "red",
          "createdAt": "2026-04-16T12:00:00Z"
        }
      ],
      "canvasState": { "zoom": 1.0, "panX": 0, "panY": 0 }
    }
  ],
  "userPreference": {
    "theme": "dark",
    "lastViewedBoardId": "550e8400-e29b-41d4-a716-446655440000"
  },
  "appVersion": "1.0.0"
}
```

---

## Data Validation & Error Handling

### Create Board

- Input: title (string), description (string, optional)
- Validation:
  - Title: 1-256 chars, required, trim whitespace
  - Description: 0-1000 chars, optional, trim whitespace
  - ID: Auto-generate UUID
  - Timestamps: Auto-set to current UTC time
- Error: If title is empty after trim → Show user error "Board title required"

### Add Note

- Input: boardId, title, content, position (optional; default 100, 100)
- Validation:
  - At least one of title/content must be non-empty after trim
  - Title max 256 chars; content max 5000 chars
  - boardId must reference existing Board
  - Position: if provided, must be finite numbers
- Error: If board not found → Show user error "Board not found"

### Create Connection

- Input: sourceNoteId, targetNoteId (boardId auto-determined from Notes)
- Validation:
  - Both note IDs must exist
  - sourceNoteId ≠ targetNoteId
  - No duplicate connection with same source/target
  - Determine sourceBoardId and targetBoardId from the notes
- Error cases:
  - "Source note not found"
  - "Target note not found"
  - "Cannot connect note to itself"
  - "Connection already exists between these notes"

### Update Note Position

- Input: noteId, position { x, y }
- Validation:
  - x and y must be finite numbers
  - noteId must exist
- Derived effect: Update Board.updatedAt to current time (cascade)

### Delete Note

- Input: noteId
- Effects:
  - Remove Note from Board.notes array
  - Cascade delete all Connections with sourceNoteId or targetNoteId = noteId
  - Update Board.updatedAt

---

## Future Enhancements (Deferred)

- **Connection Labels** (v2): Add optional label field to Connection for relationship types (e.g., "knows", "suspects")
- **Color-Coded Notes** (v2): Add color field to Note for visual categorization
- **Tagging** (v2): Add tags array to Note
- **Note Attachments** (v2): Add attachments array to Note (URLs, images)
- **Undo/Redo** (v2): Maintain change history for board state
- **Server Sync** (v2+): Persist to backend database for multi-device support

