# Feature Specification: Investigation Board

**Feature Branch**: `001-investigation-board`  
**Created**: 2026-04-16  
**Status**: Draft  
**Input**: User description: "Detective investigation corkboard application with draggable notes, visual connections, zooming, themes, and persistent storage"

## Clarifications

### Session 2026-04-16

- Q: How should cross-board connections (FR-011) be visualized when viewing a board? → A: Display connection endpoints with visual indicators (e.g., highlighted edge markers) and allow clicking to navigate to the connected board.
- Q: Should changes be auto-saved or require explicit save action? → A: Continuously auto-save changes to local storage immediately or after brief debounce (500ms); no explicit save button required.
- Q: Should connections support semantic labels/types in MVP or defer? → A: MVP shows only unlabeled red lines; connection labels and relationship types are deferred to future enhancement.
- Q: What level of keyboard accessibility should MVP support? → A: Full keyboard support with Tab navigation, arrow keys for movement, Enter/Space to interact, and Escape to cancel actions; WCAG AA compliance required.
- Q: Should board export/backup functionality be in MVP or deferred? → A: Include in MVP: Users can export boards as JSON or CSV files for backup and data portability.

## User Scenarios & Manual Verification *(mandatory)*

### User Story 1 - Create and Organize Investigation Boards (Priority: P1)

Users want to create multiple investigation boards (like different cases) to organize their thoughts and research. Each board should have a unique title and description, and be persistent across sessions.

**Why this priority**: This is the foundational feature that enables all other functionality. Without boards, users have no organizational structure.

**Independent Verification**: User can create a new board, view it in a list, and the board persists when the page is refreshed with all data intact.

**Acceptance Scenarios**:

1. **Given** the user is on the home page, **When** they click "Create New Board", **Then** a new empty board appears with editable title and description fields
2. **Given** a user has created multiple boards, **When** they navigate back to the home page, **Then** all boards are listed and remain after page refresh
3. **Given** a user views a board, **When** they edit the title or description, **Then** changes are saved immediately and persist

---

### User Story 2 - Add and Manage Notes Within a Board (Priority: P1)

Users want to add notes to each board with a title, content, and automatically tracked creation date. Notes should be editable and deletable to refine investigations over time.

**Why this priority**: Notes are the core information unit that investigators capture on their corkboard.

**Independent Verification**: User can add a note with title and content, see it appear with a timestamp, edit the content, and delete it. All changes persist.

**Acceptance Scenarios**:

1. **Given** a user opens a board, **When** they click "Add Note", **Then** a new sticky card appears with empty title and content fields
2. **Given** a user has added a note, **When** they view that note, **Then** it displays the handwritten-style title, content, and creation date
3. **Given** a user modifies a note's title or content, **When** they finish editing, **Then** changes save automatically
4. **Given** a user clicks delete on a note, **When** they confirm, **Then** the note is removed from the board

---

### User Story 3 - Drag and Drop Notes with Smooth Animations (Priority: P1)

Users want to freely position notes anywhere on the board canvas as if arranging physical sticky notes on a corkboard. Movement should be smooth and intuitive with visual feedback.

**Why this priority**: Spatial organization is core to the detective aesthetic—users need freeform layout control.

**Independent Verification**: User can click and drag notes around the canvas, drop them in new positions, and animations play smoothly. Position persists after page refresh.

**Acceptance Scenarios**:

1. **Given** a user hovers over a note, **When** the cursor changes to indicate it's draggable, **Then** the note is clearly draggable
2. **Given** a user drags a note across the canvas, **When** they move the mouse, **Then** the note follows smoothly with no lag
3. **Given** a user releases a note in a new position, **When** they drop it, **Then** it stays in that position and the position persists

---

### User Story 4 - Connect Notes with Visual String-Like Lines (Priority: P1)

Users want to create visual connections between notes (e.g., "Person A is related to Person B") using red string-like lines. Lines should update dynamically as notes move, and connections should be visible and editable.

**Why this priority**: Connections are essential for showing relationships and building the investigation narrative.

**Independent Verification**: User can create a connection between two notes, see a red line appear, drag notes and see the line update, and delete the connection. Connections persist.

**Acceptance Scenarios**:

1. **Given** a user opens the connection menu on a note, **When** they select another note to connect to, **Then** a red dynamic line appears connecting the two notes
2. **Given** two notes are connected, **When** the user drags one note, **Then** the line updates smoothly to maintain the connection
3. **Given** a user can see the list of connections for a note, **When** they click to remove a connection, **Then** the red line disappears
4. **Given** notes are on different boards, **When** a user creates a cross-board connection, **Then** it remains valid and visible when viewing connected boards

---

### User Story 5 - Navigate Canvas with Zoom and Pan (Priority: P1)

Users want to zoom in/out on the investigation board and pan around to manage large boards with many notes. Navigation should feel natural and responsive.

**Why this priority**: As boards grow with many notes and connections, users need these controls to stay organized.

**Independent Verification**: User can zoom using scroll wheel/pinch, pan by clicking and dragging background, and zoom/pan levels persist on page refresh.

**Acceptance Scenarios**:

1. **Given** a user is viewing a board, **When** they scroll the mouse wheel, **Then** the board zooms in and out smoothly around the cursor
2. **Given** a user is zoomed in, **When** they click and drag the background (not on a note), **Then** the view pans smoothly
3. **Given** a user has zoomed/panned, **When** they refresh the page, **Then** the zoom and pan settings are restored

---

### User Story 6 - Toggle Between Dark and Light Themes (Priority: P2)

Users want to switch between dark and light themes based on their preference. The choice should be saved and applied consistently across the application.

**Why this priority**: Theme preference improves user experience and accessibility, though core functionality works without it.

**Independent Verification**: User can toggle theme via a switch, the entire UI changes immediately, and theme preference persists after refresh.

**Acceptance Scenarios**:

1. **Given** a user is viewing the app in light mode, **When** they click the theme toggle, **Then** the UI switches to dark mode with all colors appropriately inverted
2. **Given** a user has selected dark mode, **When** they refresh the page, **Then** dark mode is still active
3. **Given** a user switches between light and dark, **When** the handwritten fonts and detective aesthetic are preserved, **Then** the theme change only affects background and accent colors

---

### User Story 7 - Search Notes Across Boards (Priority: P3)

Users want to search for notes by title or content to quickly find information across multiple boards without scrolling through everything.

**Why this priority**: This is a convenience feature that becomes valuable as the application grows with many notes.

**Independent Verification**: User can type in a search box, relevant notes from all boards are highlighted/filtered, and search results are instantly updated.

**Acceptance Scenarios**:

1. **Given** a user enters a search term, **When** the search is performed, **Then** notes matching title or content are displayed/highlighted
2. **Given** a user is viewing search results, **When** they click on a result, **Then** they navigate to that note on its board
3. **Given** a user clears the search, **When** the search is dismissed, **Then** all notes are visible again

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to create new boards with a unique title and description
- **FR-002**: Users MUST be able to delete boards; deleting a board also removes all notes and connections within it
- **FR-003**: Users MUST be able to edit board title and description after creation
- **FR-004**: Users MUST be able to create notes within a board with a handwritten-style title and free-form content text
- **FR-005**: Each note MUST automatically receive a creation date/timestamp upon creation
- **FR-006**: Users MUST be able to edit a note's title and content after creation
- **FR-007**: Users MUST be able to delete notes from a board
- **FR-008**: Users MUST be able to drag notes freely to any position on the canvas with smooth animations
- **FR-009**: Notes MUST remain in their last positioned location when the board is closed and reopened
- **FR-010**: Users MUST be able to create visual connections between any two notes within the same board
- **FR-011**: Users MUST be able to create visual connections between notes across different boards; cross-board connection endpoints MUST be visually indicated (e.g., highlighted edge markers) on the canvas, and clicking them MUST navigate to the connected board
- **FR-012**: Connections MUST be displayed as dynamic red string-like lines that update in real-time as connected notes move; cross-board connections MUST show visual indicators at the canvas edge to indicate external board connections
- **FR-013**: Users MUST be able to view and delete existing connections on a note
- **FR-014**: Users MUST be able to zoom in and out on the board canvas using standard scroll/pinch gestures
- **FR-015**: Users MUST be able to pan across the canvas by clicking and dragging the background
- **FR-016**: Zoom and pan state MUST persist when the user leaves and returns to a board
- **FR-017**: The application MUST display in both a dark theme and a light theme
- **FR-018**: Users MUST be able to toggle between themes using a visible switch
- **FR-019**: Theme preference MUST persist across sessions
- **FR-020**: The board and note titles MUST use handwritten-style fonts to enhance the detective aesthetic
- **FR-021**: The application MUST support searching notes by title or content across all boards
- **FR-022**: Search results MUST show matching notes with clear highlighting or filtering
- **FR-023**: All user data (boards, notes, connections, positions, theme preference) MUST persist using local browser storage (MVP); changes MUST be automatically saved to local storage immediately upon user action or after a brief debounce period (≤500ms) with no explicit save button required
- **FR-024**: The application MUST support full keyboard navigation: Tab to navigate between interactive elements, arrow keys to move focus through lists/boards, Enter/Space to activate elements, Escape to cancel or close modals/dialogs
- **FR-025**: All interactive elements (buttons, form inputs, note cards, board links) MUST be keyboard-accessible and include visible focus indicators to meet WCAG AA standards
- **FR-026**: Canvas interactions (zoom with keyboard shortcuts like +/- or Ctrl+scroll, pan with arrow keys while holding spacebar) MUST be supported as keyboard alternatives to mouse/touch
- **FR-027**: Users MUST be able to export an individual board (including all notes and connections) as a JSON file for backup and data portability
- **FR-028**: Users MUST be able to export an individual board as a CSV file with notes and basic metadata (note titles, content, creation dates, connection count)
- **FR-029**: Users MUST be able to import a previously exported JSON board file to restore board data and connections
- **FR-030**: Export files MUST include all board data (title, description, all notes with positions, all connections, creation dates) in a portable, human-readable format

### Key Entities

- **Board**: Represents an investigation board; contains title, description, creation date, notes collection, connections collection, and zoom/pan state
- **Note**: Represents an individual note/sticky card; contains title (string), content (string), creation date (timestamp), position on canvas (x, y coordinates), and board reference
- **Connection**: Represents a relationship between two notes; contains source note reference, target note reference, and color (red). Note: Connection labels and relationship types are deferred to a future enhancement; MVP does not include labeled connections.
- **UserPreference**: Stores user settings; contains selected theme (light/dark) and other UI preferences

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a new board and add 10 notes with varied content in under 2 minutes
- **SC-002**: Board with 50 notes loads and renders smoothly without noticeable lag or performance degradation
- **SC-003**: Dragging a note with 5+ connections shows smooth animation with no visible stuttering
- **SC-004**: Creating a connection between two notes completes in under 500ms from user action to visual update
- **SC-005**: Zoom and pan interactions feel responsive with <100ms delay between user input and visual feedback
- **SC-006**: Theme toggle switches visual appearance within <200ms
- **SC-007**: Search across 100 notes completes and displays results within <1 second
- **SC-008**: All user data persists correctly: reopening the browser shows boards, notes, positions, connections, and theme exactly as left; auto-save completes within 500ms of user action without visible lag or save indicators
- **SC-009**: The application is usable on mobile, tablet, and desktop with responsive layout adjusting to each screen size
- **SC-010**: All interactive elements are keyboard-accessible with visible focus indicators; users can complete primary workflows (create board, add note, navigate, create connection) using only keyboard
- **SC-011**: Board export (JSON or CSV) completes within <2 seconds for a board with 50 notes and connections
- **SC-012**: Board import from JSON file correctly restores all data (notes, positions, connections, board metadata) within <1 second
- **SC-013**: Users report the interface feels intuitive and the detective aesthetic enhances the investigation experience (subjective user feedback)

## Assumptions

- **Browser Compatibility**: The application targets modern browsers with support for ES6+ JavaScript, HTML5 Canvas, and local storage (Chrome, Firefox, Safari, Edge latest versions)
- **User Device Capability**: Users have devices capable of running a web application with reasonable performance (not requiring 3D acceleration for MVP)
- **Local Storage Capacity**: MVP uses browser local storage which typically offers 5-10MB per domain; this is sufficient for MVP with moderate usage (~1000 notes)
- **Color Accessibility**: Dark and light themes are designed to meet WCAG AA color contrast standards for readability
- **Keyboard Accessibility**: The MVP includes full keyboard navigation support (Tab, arrow keys, Enter/Space, Escape) and must meet WCAG AA accessibility standards for keyboard-only users
- **Data Export**: MVP includes board export/import functionality; users can export boards as JSON (with full data) or CSV (simplified format) for backup and data portability; import supports JSON files only
- **Handwritten Fonts**: Handwritten-style fonts are sourced from Google Fonts or similar CDN; network connectivity is assumed for font loading
- **Single User**: MVP is single-user; real-time collaboration is deferred as an optional enhancement (no server-side data sync needed)
- **Connection Labels**: MVP connections are unlabeled (red lines only); semantic labels and relationship types (e.g., "knows", "suspects") are deferred to a future enhancement
- **Data Privacy**: All data remains on the user's device; no data is transmitted to external servers (MVP)
- **Initial Data State**: Users start with an empty application; they must create their first board before using any features
- **Connection Limit**: No enforced limit on the number of connections per note; performance may degrade with extremely high numbers (>100 connections per note)
- **Viewport Size**: The application assumes a minimum viewport of 320px width (mobile) and scales up to desktop; very small screens may have limited usability

## Edge Cases

- What happens when a user creates a connection to a note on the same board repeatedly (duplicate connections)? The system SHOULD prevent duplicate connections; only one connection may exist between any pair of notes.
- What happens when a user deletes a board while viewing another board's connection to it? All connections to/from the deleted board are automatically removed.
- What happens when a user drag-drops a note outside the visible canvas boundary? The note should remain accessible by panning or zooming out; no hard boundaries are enforced.
- What happens when a user enables dark mode while viewing a board with specific note colors (if color-coding is added later)? Colors are adjusted to maintain contrast and visual distinctiveness in dark mode.
- What happens when local storage is full? The application should warn the user that local storage capacity is exceeded and suggest exporting boards or deleting boards to free up space.
- What happens when a user has 1000+ notes across multiple boards? The search and rendering should remain performant; if not, pagination or virtual scrolling may be needed (defer if performance is acceptable).

