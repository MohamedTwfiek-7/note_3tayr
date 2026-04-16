# Manual Testing Guide: Investigation Board

This document outlines all manual tests required to verify the Investigation Board application meets quality standards.

**Note**: Per project constitution, ZERO automated tests are created. All verification is through manual testing and code review.

## Test Environment Setup

### Prerequisites
1. Fresh browser session (or clear localStorage: `localStorage.clear()`)
2. Modern browser (Chrome, Firefox, Safari, Edge)
3. Development server running: `npm run dev`
4. Access to browser DevTools (F12)

---

## Phase 1: Board Management Tests

### Test 1.1: Create Board
**Steps:**
1. Visit http://localhost:3000
2. Click "➕ New Board" button
3. Enter title: "Test Case #1"
4. Enter description: "Initial testing board"
5. Click "➕ Create"

**Expected Results:**
- Board appears in grid with correct title and description
- Created timestamp displays (Today's date)
- Board shows "0 notes" and "0 connections"
- Modal closes automatically
- Home page still displays

**Pass/Fail:** ___________

### Test 1.2: Edit Board
**Steps:**
1. From home page, find "Test Case #1" board
2. Click "✏️ Edit" button
3. Change title to "Test Case #1 - Updated"
4. Change description to "Updated description"
5. Click "💾 Update"

**Expected Results:**
- Modal closes
- Board card shows updated title
- Description updated
- Board card still in grid

**Pass/Fail:** ___________

### Test 1.3: Delete Board
**Steps:**
1. From home page, find a test board
2. Click "🗑️ Delete" button
3. Confirm deletion dialog

**Expected Results:**
- Confirmation dialog appears with count of notes/connections
- After confirmation, board disappears from grid
- If no boards remain, empty state shows

**Pass/Fail:** ___________

### Test 1.4: Board Persistence
**Steps:**
1. Create a board with title "Persistence Test"
2. Refresh page (Ctrl+R or F5)

**Expected Results:**
- Board still appears in grid after refresh
- Title and description unchanged
- No data loss

**Pass/Fail:** ___________

---

## Phase 2: Note Management Tests

### Test 2.1: Create Note
**Steps:**
1. Open any board (click title or "Open" button)
2. Click "➕ Add Note" button
3. Enter title: "Suspect A"
4. Enter content: "Male, 6ft tall, suspicious behavior"
5. Click "➕ Create"

**Expected Results:**
- Note appears on canvas as yellow sticky note
- Title shows with handwritten font (Caveat)
- Content visible with line wrapping
- Creation date and time displayed at bottom
- "✏️ Edit" and "🗑️" buttons visible
- Modal closes

**Pass/Fail:** ___________

### Test 2.2: Edit Note
**Steps:**
1. In open board, click "✏️ Edit" on any note
2. Change title to "Suspect A - Updated"
3. Change content to "Additional details"
4. Click "💾 Update"

**Expected Results:**
- Modal closes
- Note shows updated title and content
- Timestamp unchanged (original creation time)

**Pass/Fail:** ___________

### Test 2.3: Delete Note
**Steps:**
1. In open board, click "🗑️" button on a note
2. Confirm deletion dialog

**Expected Results:**
- Confirmation dialog appears asking "Delete this note?"
- After confirmation, note disappears from canvas
- Board still displays other notes

**Pass/Fail:** ___________

### Test 2.4: Note Count in Header
**Steps:**
1. Create board and add exactly 5 notes
2. Observe header

**Expected Results:**
- Board card on home page shows "📝 5 notes"
- Board header shows correct count

**Pass/Fail:** ___________

### Test 2.5: Note Persistence
**Steps:**
1. Create 3 notes with specific titles and content
2. Refresh page
3. Reopen board

**Expected Results:**
- All 3 notes appear with same titles and content
- No data loss
- Timestamps show original creation dates

**Pass/Fail:** ___________

---

## Phase 3: Canvas Interaction Tests

### Test 3.1: Drag Note
**Steps:**
1. Open board with notes
2. Click and drag a note from top-left to center of canvas
3. Release mouse

**Expected Results:**
- Note moves smoothly as dragging
- No lag or stuttering
- Note stays in new position
- No other notes affected

**Pass/Fail:** ___________

### Test 3.2: Drag Note and Persist Position
**Steps:**
1. Drag 3 notes to specific positions (e.g., corners)
2. Refresh page
3. Reopen board

**Expected Results:**
- All notes appear in exact same positions
- No position reset to default
- Smooth layout preservation

**Pass/Fail:** ___________

### Test 3.3: Canvas Zoom
**Steps:**
1. Open board with notes
2. Scroll mouse wheel up (zoom in)
3. Scroll mouse wheel down (zoom out)
4. Use "+ / -" buttons in bottom-left

**Expected Results:**
- Canvas zooms smoothly around cursor
- Min zoom: 10% (board very small)
- Max zoom: 500% (board very large)
- No visual artifacts or lag
- Controls appear responsive

**Pass/Fail:** ___________

### Test 3.4: Canvas Pan
**Steps:**
1. Open board with notes
2. Hold Spacebar and drag canvas
3. Use Arrow keys to pan

**Expected Results:**
- Canvas moves smoothly
- Notes follow as viewport pans
- No jumping or stuttering

**Pass/Fail:** ___________

### Test 3.5: Zoom/Pan Persistence
**Steps:**
1. Zoom to 150% and pan to specific location
2. Refresh page
3. Reopen same board

**Expected Results:**
- Canvas shows same zoom level
- Pan position restored
- Same notes visible

**Pass/Fail:** ___________

---

## Phase 4: Theme Tests

### Test 4.1: Light to Dark Theme
**Steps:**
1. Ensure light theme active
2. Click theme toggle (🌙 moon button) in header
3. Observe all elements

**Expected Results:**
- Entire UI switches to dark colors
- Background becomes dark slate
- Text becomes light
- No white flashes or glitches
- All components update (buttons, inputs, cards, modals)

**Pass/Fail:** ___________

### Test 4.2: Dark to Light Theme
**Steps:**
1. Switch to dark theme
2. Click theme toggle (☀️ sun button)
3. Observe all elements

**Expected Results:**
- UI switches back to light
- All components update
- No visual glitches

**Pass/Fail:** ___________

### Test 4.3: Theme Persistence
**Steps:**
1. Switch to dark theme
2. Refresh page

**Expected Results:**
- Dark theme still active after refresh
- Preference saved

**Pass/Fail:** ___________

### Test 4.4: Color Contrast
**Steps:**
1. Open browser DevTools (F12)
2. Open Accessibility inspector
3. Check color contrast on various elements
4. Repeat in light and dark themes

**Expected Results:**
- All text shows 4.5:1+ contrast ratio (WCAG AA)
- Buttons, links, inputs all meet standards
- No color combinations too close to read

**Pass/Fail:** ___________

---

## Phase 5: Export/Import Tests

### Test 5.1: Export Board as JSON
**Steps:**
1. Open any board
2. Click "📤 Export" button (on home page)
3. Select "📋 Export as JSON (full backup)"

**Expected Results:**
- File downloads as `investigation-boards-YYYY-MM-DD.json`
- File contains JSON with board data

**Pass/Fail:** ___________

### Test 5.2: Export Board as CSV
**Steps:**
1. From home page, click "📤 Export"
2. Select "📊 Export as CSV (notes only)"

**Expected Results:**
- File downloads as `investigation-boards-YYYY-MM-DD.csv`
- CSV contains headers: "Board Name", "Note Title", "Note Content", "Created Date"
- All notes listed with correct data

**Pass/Fail:** ___________

### Test 5.3: Import JSON
**Steps:**
1. Create board "Export Test" with 3 notes
2. Export as JSON
3. Go to home page
4. Click "📥 Import"
5. Select downloaded JSON file

**Expected Results:**
- File uploads without error
- New board appears in grid with "_imported" indicator
- All 3 notes appear with same titles/content
- Positions preserved

**Pass/Fail:** ___________

### Test 5.4: Import Validates Format
**Steps:**
1. Create invalid JSON file (corrupt data)
2. Click "📥 Import"
3. Select invalid file

**Expected Results:**
- Error modal appears with descriptive message
- Import doesn't create corrupted board
- App remains stable

**Pass/Fail:** ___________

### Test 5.5: Export/Import Data Integrity
**Steps:**
1. Create board with specific data:
   - 5 notes with content
   - Specific positions
   - Different creation dates
2. Export as JSON
3. Import JSON
4. Compare original vs imported

**Expected Results:**
- Note titles match exactly
- Content matches exactly
- Positions identical
- Timestamps preserved
- No data loss or corruption

**Pass/Fail:** ___________

---

## Phase 6: Keyboard Navigation Tests

### Test 6.1: Tab Navigation
**Steps:**
1. Press Tab repeatedly on home page
2. Observe focus moving between elements

**Expected Results:**
- Focus visible on buttons, inputs, cards
- Focus order logical (left-to-right, top-to-bottom)
- All interactive elements reachable
- Focus trap doesn't escape

**Pass/Fail:** ___________

### Test 6.2: Enter to Activate
**Steps:**
1. Tab to "➕ New Board" button
2. Press Enter

**Expected Results:**
- Modal opens as if clicked
- Button state shows activation

**Pass/Fail:** ___________

### Test 6.3: Escape to Close Modal
**Steps:**
1. Open any modal (create board, edit note, etc.)
2. Press Escape

**Expected Results:**
- Modal closes immediately
- Focus returns to previously focused element
- No content saved if form incomplete

**Pass/Fail:** ___________

### Test 6.4: Form Navigation
**Steps:**
1. Open "Create Note" modal
2. Tab through form fields
3. Enter data with Tab between fields
4. Use Space to toggle checkboxes (if any)
5. Press Enter to submit

**Expected Results:**
- Tab moves between title input, content textarea, buttons
- Shift+Tab goes backward
- Space activates buttons
- Enter submits form

**Pass/Fail:** ___________

### Test 6.5: Focus Indicators
**Steps:**
1. Press Tab to focus various elements
2. Observe focus ring/indicator

**Expected Results:**
- All buttons show visible focus ring
- Inputs show focus border
- No invisible focus states
- Contrast sufficient on focus state

**Pass/Fail:** ___________

### Test 6.6: Keyboard-Only Navigation
**Steps:**
1. Use ONLY keyboard (no mouse)
2. Navigate to board, add note, edit note, delete board
3. Complete full workflow without touching mouse

**Expected Results:**
- All actions completable with keyboard
- Tab, Enter, Escape sufficient
- No functionality requires mouse-only

**Pass/Fail:** ___________

---

## Phase 7: Responsive Design Tests

### Test 7.1: Mobile (320px width)
**Steps:**
1. Open DevTools, set device: iPhone SE (375px)
2. Verify home page layout
3. Navigate to board and add note

**Expected Results:**
- Single column layout for board cards
- Full-width buttons (no overflow)
- Touch-friendly button sizes (min 44px)
- No horizontal scrolling
- Text readable without zoom

**Pass/Fail:** ___________

### Test 7.2: Tablet (768px width)
**Steps:**
1. Set device width to 768px
2. Verify layout

**Expected Results:**
- 2-column grid for board cards
- Adequate spacing
- Canvas scales with viewport
- No horizontal scrolling

**Pass/Fail:** ___________

### Test 7.3: Desktop (1400px width)
**Steps:**
1. Set device width to 1400px
2. Verify layout

**Expected Results:**
- 3-column grid for board cards
- Full React Flow canvas visible
- Optimal use of space
- No awkward wrapping

**Pass/Fail:** ___________

### Test 7.4: Viewport Scaling
**Steps:**
1. Resize browser window from 320px to 1920px
2. Observe layout changes

**Expected Results:**
- Layout adapts smoothly
- Breakpoints trigger appropriately
- No broken layouts at any size
- Content readable at all sizes

**Pass/Fail:** ___________

### Test 7.5: Touch Events (Mobile)
**Steps:**
1. Use actual mobile device or DevTools device mode with touch
2. Tap buttons
3. Drag note on canvas

**Expected Results:**
- Buttons respond to tap
- Drag works with touch
- No "click" required on hover (no hover-only features)

**Pass/Fail:** ___________

---

## Phase 8: Performance Tests

### Test 8.1: Initial Load Time
**Steps:**
1. Open DevTools Network tab
2. Hard refresh (Ctrl+Shift+R)
3. Observe load time

**Expected Results:**
- Page interactive within 2 seconds
- No blocking scripts
- Smooth visual load (no jank)

**Pass/Fail:** ___________

### Test 8.2: Note Drag Responsiveness
**Steps:**
1. Create board with 10 notes
2. Drag a note
3. Observe DevTools performance

**Expected Results:**
- Drag feels instant (no lag)
- <100ms response to drag input
- Smooth 60fps animation
- No dropped frames

**Pass/Fail:** ___________

### Test 8.3: Large Dataset (50 Notes)
**Steps:**
1. Create board and add 50 notes
2. Interact with canvas (drag, zoom, pan)

**Expected Results:**
- No lag or stutter
- 60fps maintained
- Interactions responsive

**Pass/Fail:** ___________

### Test 8.4: Search Performance
**Steps:**
1. Create multiple boards with 50+ notes total
2. Use search (when available)
3. Observe search speed

**Expected Results:**
- Results show within 1 second
- No lag while typing
- Smooth search experience

**Pass/Fail:** ___________

### Test 8.5: Memory Usage
**Steps:**
1. Open DevTools Memory tab
2. Take heap snapshot before operation
3. Create/delete 20 boards
4. Take heap snapshot after
5. Check for memory leaks

**Expected Results:**
- Heap size stable (no unbounded growth)
- Garbage collection working
- No obvious memory leaks

**Pass/Fail:** ___________

---

## Phase 9: Browser Compatibility

### Test 9.1: Chrome/Chromium
**Browser:** Chrome 120+
**Steps:**
1. Run all critical tests (board CRUD, notes, canvas)

**Expected Results:**
- All features work
- No console errors
- Smooth performance

**Pass/Fail:** ___________

### Test 9.2: Firefox
**Browser:** Firefox 121+
**Steps:**
1. Run all critical tests

**Expected Results:**
- All features work
- No console errors
- Theme toggle works

**Pass/Fail:** ___________

### Test 9.3: Safari
**Browser:** Safari 17+
**Steps:**
1. Run all critical tests

**Expected Results:**
- All features work
- localStorage works
- Touch events work on macOS

**Pass/Fail:** ___________

### Test 9.4: Edge
**Browser:** Edge 120+
**Steps:**
1. Run all critical tests

**Expected Results:**
- All features work
- No compatibility issues

**Pass/Fail:** ___________

---

## Phase 10: Error Handling

### Test 10.1: Invalid Input
**Steps:**
1. Try creating board with empty title
2. Try creating note with empty title

**Expected Results:**
- Error message appears
- Form not submitted
- User can correct and retry

**Pass/Fail:** ___________

### Test 10.2: Character Limits
**Steps:**
1. Enter 200 characters in title field (max 100)

**Expected Results:**
- Input stops at limit
- No truncation after submission
- User aware of limit

**Pass/Fail:** ___________

### Test 10.3: localStorage Quota
**Steps:**
1. Fill localStorage near capacity
2. Try adding large board

**Expected Results:**
- Graceful error message
- No app crash
- User informed of quota issue

**Pass/Fail:** ___________

### Test 10.4: Corrupt Data Recovery
**Steps:**
1. Manually corrupt localStorage (edit it in DevTools)
2. Refresh app

**Expected Results:**
- App loads with default state (new session)
- No crash
- Previous valid data still exists

**Pass/Fail:** ___________

---

## Overall Test Results Summary

| Phase | Category | Passed | Failed | Notes |
|-------|----------|--------|--------|-------|
| 1 | Board Management | _/4 | _/4 | |
| 2 | Note Management | _/5 | _/5 | |
| 3 | Canvas Interaction | _/5 | _/5 | |
| 4 | Theme | _/4 | _/4 | |
| 5 | Export/Import | _/5 | _/5 | |
| 6 | Keyboard Navigation | _/6 | _/6 | |
| 7 | Responsive Design | _/5 | _/5 | |
| 8 | Performance | _/5 | _/5 | |
| 9 | Browser Compat | _/4 | _/4 | |
| 10 | Error Handling | _/4 | _/4 | |

**TOTAL: _/47 tests passed**

---

## Sign-Off

**Tester Name:** ___________________
**Date:** ___________________
**Overall Status:** ☐ PASS ☐ FAIL
**Notes:** ________________________________________

Release approved for: ___________________
