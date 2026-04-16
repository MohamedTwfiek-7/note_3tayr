# Contract: Board Export/Import

**Date**: 2026-04-16  
**Purpose**: Define schemas and validation for JSON and CSV export/import formats

---

## JSON Export Schema

**Format**: Portable JSON containing full board data for backup and cross-device transfer

### JSON Export Structure

```json
{
  "format": "investigation-board-export",
  "version": "1.0.0",
  "exportDate": "2026-04-16T14:30:00Z",
  "exportedBoard": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Missing Person Case #123",
    "description": "Jane Doe investigation",
    "createdAt": "2026-04-16T10:30:00Z",
    "updatedAt": "2026-04-16T14:25:00Z",
    "notes": [
      {
        "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
        "title": "Witness: John Smith",
        "content": "Saw Jane at coffee shop...",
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
        "color": "red",
        "createdAt": "2026-04-16T12:00:00Z"
      }
    ],
    "canvasState": {
      "zoom": 1.5,
      "panX": 100,
      "panY": -50
    }
  }
}
```

### JSON Export Validation Rules

- `format`: Must be exactly "investigation-board-export"
- `version`: Must be "1.0.0" (allows future migrations)
- `exportDate`: ISO 8601 timestamp, auto-set to current time
- `exportedBoard`: Complete Board object with all notes and connections
- All timestamps: ISO 8601 format in UTC
- All UUIDs: Valid UUID v4 format

### JSON Import Validation Rules

**Requirements for successful import**:

1. **File format**: Valid JSON (reject if parse fails)
2. **Top-level structure**:
   - Must have `format: "investigation-board-export"`
   - Must have `version` (current version: "1.0.0")
   - Must have `exportedBoard` object

3. **Board data**:
   - `title`: Required, 1-256 chars
   - `description`: Optional, 0-1000 chars
   - `notes`: Array of Notes (0-1000 items)
   - `connections`: Array of Connections (0-5000 items)
   - `canvasState`: Optional canvas zoom/pan

4. **Note validation**:
   - Each note must have `id` (UUID), `title` or `content` (not both empty)
   - `position`: Object with x, y as finite numbers
   - `createdAt`, `updatedAt`: Valid ISO 8601 timestamps

5. **Connection validation**:
   - Each connection must have `sourceNoteId`, `targetNoteId` (both must exist in imported notes)
   - `color: "red"` (only red supported)
   - IDs must form valid references

**Import Process**:

1. Parse JSON file
2. Validate structure against rules above
3. If any validation fails, reject and show user error message
4. If valid:
   - Generate new board ID (don't use import ID to avoid conflicts)
   - Map imported note IDs to new note IDs (maintain connection references)
   - Add imported board to boards array
   - Save to LocalStorage with debounce
   - Show success message with new board name

**Error Messages**:

- "Invalid file format: not a valid Investigation Board export"
- "Unsupported export version: {version}. Current version: 1.0.0"
- "Board data is missing or invalid"
- "Some notes reference non-existent connections (import aborted)"
- "File size exceeds limit (max 5MB)"

---

## CSV Export Schema

**Format**: Simplified export for data analysis and reporting (notes only, no connections)

### CSV Export Structure

```csv
Board Title,Note Title,Note Content,Created Date,Created Time
Missing Person Case #123,Witness: John Smith,"Saw Jane at coffee shop on morning of 4/10. Wearing blue jacket.",2026-04-16,11:00 AM
Missing Person Case #123,Timeline,"- 9:00 AM: Last seen at home
- 9:30 AM: Witness spot at coffee shop
- 10:00 AM: Failed to arrive at work",2026-04-16,11:15 AM
```

### CSV Export Columns

| Column | Data Type | Example | Notes |
|--------|-----------|---------|-------|
| Board Title | String | "Missing Person Case #123" | Repeated for each note on board |
| Note Title | String | "Witness: John Smith" | Truncated if >256 chars |
| Note Content | String | "Saw Jane at..." | Quoted; newlines preserved |
| Created Date | Date (YYYY-MM-DD) | 2026-04-16 | Extracted from ISO timestamp |
| Created Time | Time (HH:MM AM/PM) | 11:00 AM | Extracted from ISO timestamp, formatted |

### CSV Export Rules

- **Character encoding**: UTF-8 with BOM (Excel compatibility)
- **Delimiter**: Comma (,)
- **Quote character**: Double quote (") for fields containing commas/newlines
- **Notes included**: Only notes from the exported board (connections not exported to CSV)
- **Filename**: `Board_Name_[timestamp].csv` (e.g., `Missing_Person_Case_123_2026-04-16_14-30.csv`)

**Limitations**:
- CSV export does not preserve note positions or connections (use JSON for full data)
- CSV is for data review/reporting only
- CSV import is NOT supported (use JSON import for data restoration)

---

## Export Triggers & UX

### Export Menu

- Button in board header: "Export Board"
- Dropdown options:
  1. "Download as JSON" → saves full board data
  2. "Download as CSV" → saves notes table

### JSON Export Success Flow

1. User clicks "Export Board" → "Download as JSON"
2. Browser downloads file: `Investigation_Board_[boardId]_[timestamp].json`
3. Show success toast: "Board exported successfully"
4. File ready for backup/email/transfer

### CSV Export Success Flow

1. User clicks "Export Board" → "Download as CSV"
2. Browser downloads file: `Investigation_Board_[boardName]_[timestamp].csv`
3. Show success toast: "Board exported as CSV"
4. File ready for Excel/Google Sheets

### Import UX

1. Button near board list: "Import Board from JSON"
2. User selects JSON file
3. System validates file (show spinner)
4. If valid: Create new board with imported data, navigate to it
5. If invalid: Show error modal with specific validation failure reason
6. "Try again" button to re-select file

---

## Backward Compatibility & Versioning

**Current Version**: 1.0.0

**Future considerations**:
- If data model changes in v2, export version will become "2.0.0"
- Import logic will handle both "1.0.0" and "2.0.0" formats with migration
- Export always uses current app version

