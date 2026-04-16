# Contract: LocalStorage API

**Date**: 2026-04-16  
**Purpose**: Define LocalStorage storage schema, keys, and persistence behavior

---

## LocalStorage Key Structure

**Single storage key** (all data in one entry for atomic operations):

```
investigationBoardData: string // JSON stringified AppState
```

### AppState Root Schema

```typescript
interface AppState {
  appVersion: string; // "1.0.0" - enables migrations
  boards: Board[];
  userPreference: UserPreference;
  lastSyncTime: string; // ISO 8601 timestamp of last save
}
```

---

## Serialization Format

**Format**: JSON with ISO 8601 date strings (NOT timestamps)

**Example Full AppState**:

```json
{
  "appVersion": "1.0.0",
  "boards": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Case #1",
      "description": "Description",
      "createdAt": "2026-04-16T10:30:00.000Z",
      "updatedAt": "2026-04-16T14:25:00.000Z",
      "notes": [
        {
          "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
          "boardId": "550e8400-e29b-41d4-a716-446655440000",
          "title": "Note 1",
          "content": "Content",
          "position": { "x": 100, "y": 200 },
          "createdAt": "2026-04-16T11:00:00.000Z",
          "updatedAt": "2026-04-16T11:00:00.000Z"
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
          "createdAt": "2026-04-16T12:00:00.000Z"
        }
      ],
      "canvasState": {
        "zoom": 1.0,
        "panX": 0,
        "panY": 0
      }
    }
  ],
  "userPreference": {
    "theme": "light",
    "lastViewedBoardId": "550e8400-e29b-41d4-a716-446655440000"
  },
  "lastSyncTime": "2026-04-16T14:30:00.000Z"
}
```

---

## Persistence Behavior

### Save Strategy: Debounced Batch Write

**When**: Every change to boards or preferences
**How**: 
1. Update in-memory AppState immediately (React state)
2. Set debounce timer: 500ms
3. On timer expiration: Serialize entire AppState to JSON and write to LocalStorage
4. Update `lastSyncTime` to current UTC time

**Benefits**:
- Single LocalStorage write per batch of changes (performant)
- Atomic operation (all data saved together or not at all)
- Responsive UI (immediate state updates in React)
- Prevents excessive LocalStorage I/O

**Debounce Implementation** (pseudo-code):

```typescript
let saveTimer: NodeJS.Timeout | null = null;

function scheduleAutoSave() {
  if (saveTimer) clearTimeout(saveTimer);
  
  saveTimer = setTimeout(() => {
    const json = JSON.stringify(appState);
    localStorage.setItem('investigationBoardData', json);
    console.log('[AUTO-SAVE] Persisted to LocalStorage');
  }, 500); // 500ms debounce
}
```

### Load Strategy: On App Startup

**When**: App initializes (app/page.tsx or _app wrapper)
**How**:
1. Read `investigationBoardData` from LocalStorage
2. If exists: Parse JSON and restore AppState
3. If missing or invalid: Initialize empty AppState with default preferences
4. Render UI with restored state

**Initialization** (pseudo-code):

```typescript
function initializeAppState(): AppState {
  try {
    const stored = localStorage.getItem('investigationBoardData');
    if (!stored) throw new Error('No stored data');
    
    const parsed = JSON.parse(stored) as AppState;
    if (!parsed.appVersion) throw new Error('Invalid version');
    
    // Validate version for future migrations
    if (parsed.appVersion !== '1.0.0') {
      console.warn(`Version mismatch: ${parsed.appVersion}`);
      // Could add migration logic here
    }
    
    return parsed;
  } catch (error) {
    console.error('Failed to load AppState:', error);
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

## Storage Limits & Quotas

### LocalStorage Capacity

- **Typical quota**: 5-10MB per domain per browser
- **MVP assumption**: 5MB minimum (sufficient for ~1000-2000 notes)

### Quota Monitoring

**When capacity approaches limit**:

1. Calculate current AppState size: `JSON.stringify(appState).length`
2. If > 4.5MB (90% of assumed quota):
   - Show warning toast: "Storage nearly full. Consider exporting and deleting old boards."
   - Disable "Add Note" button temporarily
3. If > 5MB (exceeds quota):
   - Show error modal: "Storage limit exceeded. Export your board data before adding more notes."
   - Prevent further changes (disable create/edit)
   - Suggest export or board deletion

**Example capacity check**:

```typescript
function checkStorageCapacity() {
  const sizeBytes = new TextEncoder().encode(
    JSON.stringify(appState)
  ).length;
  const sizeMB = sizeBytes / (1024 * 1024);
  
  if (sizeMB > 4.5) {
    showWarning('Storage 90% full. Export your board data.');
  }
  if (sizeMB > 5) {
    showError('Storage limit exceeded. Cannot save.');
    disableEditing();
  }
}
```

---

## Error Handling

### LocalStorage Not Available

**Scenario**: Browser disables LocalStorage (private mode, settings, etc.)

**Detection**:

```typescript
function isLocalStorageAvailable(): boolean {
  try {
    const test = '__ls_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}
```

**Fallback**: Use in-memory state only (data lost on page reload)
**User Message**: "LocalStorage unavailable. Data will not persist across page reloads."

### Corrupted Data

**Scenario**: LocalStorage contains invalid JSON or incomplete data

**Handling**:

```typescript
try {
  const stored = localStorage.getItem('investigationBoardData');
  const parsed = JSON.parse(stored);
  // Validate schema...
} catch (error) {
  console.error('Data corruption detected:', error);
  // Clear corrupted data
  localStorage.removeItem('investigationBoardData');
  // Initialize fresh state
  // Show user: "Local data was corrupted. Starting fresh. Sorry!"
}
```

### Save Failures

**Scenario**: Write to LocalStorage fails (quota exceeded, unexpected error)

**Handling**:

```typescript
try {
  const json = JSON.stringify(appState);
  localStorage.setItem('investigationBoardData', json);
} catch (error) {
  console.error('Save failed:', error);
  if (error.name === 'QuotaExceededError') {
    showError('Storage full. Cannot save. Please export your data.');
  } else {
    showError('Save failed. Your changes may be lost on page reload.');
  }
  // Keep in-memory state intact for user to export manually
}
```

---

## Data Integrity & Recovery

### Atomic Saves

- Entire AppState is written as one JSON blob
- No partial saves (either all data saved or none)
- On read failure, entire state is discarded and reinitialized

### Last Sync Time Tracking

- `lastSyncTime` updated on every successful save
- Visible in browser DevTools for debugging
- Can indicate if recent changes were persisted

### Manual Export

- Users can always export board as JSON for external backup
- Exported JSON is independent of LocalStorage (can be restored later)

### Browser Data Wipe

- If user clears browser cache/history, LocalStorage is wiped
- Application recovers gracefully (shows empty board list)
- No error thrown; app initializes with fresh state

---

## Future Enhancements (Deferred)

- **IndexedDB migration** (v2): For larger datasets (>100MB), migrate to IndexedDB
- **Cloud sync** (v2+): Server-side persistence with LocalStorage sync fallback
- **Compression** (v2): Compress JSON before storing to reduce size
- **Change log** (v2): Track edits for undo/redo functionality

