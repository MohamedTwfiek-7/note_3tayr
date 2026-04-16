'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    Node,
    Edge,
    Connection,
    useNodesState,
    useEdgesState,
    OnConnect,
    OnNodesChange,
    addEdge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Note, CanvasState, Connection as BoardConnection } from '@/lib/types';
import { NoteNode } from './NoteNode';

interface BoardCanvasProps {
    notes: Note[];
    connections: BoardConnection[];
    onUpdateNotePosition: (noteId: string, x: number, y: number) => void;
    onUpdateCanvasState: (canvasState: CanvasState) => void;
    onAddConnection: (sourceNoteId: string, targetNoteId: string) => void;
    onDeleteConnection: (connectionId: string) => void;
    onEditNote: (note: Note) => void;
    onDeleteNote: (noteId: string) => void;
    canvasState: CanvasState;
    boardId: string;
}

const nodeTypes = {
    noteNode: NoteNode,
};

/**
 * Interactive canvas for dragging and organizing notes
 * Uses React Flow for node management and visualization
 * Supports drag-to-move, zoom, and pan controls
 */
export function BoardCanvas({
    notes,
    connections,
    onUpdateNotePosition,
    onUpdateCanvasState,
    onAddConnection,
    onDeleteConnection,
    onEditNote,
    onDeleteNote,
    canvasState,
    boardId,
}: BoardCanvasProps) {
    // Convert notes to React Flow nodes
    const initialNodes: Node[] = notes.map((note) => ({
        id: note.id,
        data: {
            note,
            onEdit: () => onEditNote(note),
            onDelete: () => onDeleteNote(note.id),
        },
        position: note.position,
        type: 'noteNode',
        draggable: true,
    }));

    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [zoom, setZoom] = useState(canvasState.zoom);
    const [panX, setPanX] = useState(canvasState.panX);
    const [panY, setPanY] = useState(canvasState.panY);

    // Debounce timer for position updates
    const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);

    // Update nodes when notes change externally
    useEffect(() => {
        setNodes(
            notes.map((note) => ({
                id: note.id,
                data: {
                    note,
                    onEdit: () => onEditNote(note),
                    onDelete: () => onDeleteNote(note.id),
                },
                position: note.position,
                type: 'noteNode',
                draggable: true,
            }))
        );
    }, [notes, onEditNote, onDeleteNote, setNodes]);

    // Convert persisted board connections to React Flow edges.
    useEffect(() => {
        setEdges(
            connections
                .filter((conn) =>
                    notes.some((note) => note.id === conn.sourceNoteId) &&
                    notes.some((note) => note.id === conn.targetNoteId)
                )
                .map((conn) => ({
                    id: conn.id,
                    source: conn.sourceNoteId,
                    target: conn.targetNoteId,
                    animated: true,
                    style: { stroke: '#ef4444', strokeWidth: 2 },
                }))
        );
    }, [connections, notes, setEdges]);

    // Handle node position changes (drag-to-move)
    const handleNodesChange: OnNodesChange = useCallback(
        (changes) => {
            onNodesChange(changes);

            // Debounced position update to localStorage
            changes.forEach((change) => {
                if (change.type === 'position' && change.positionAbsolute) {
                    if (debounceTimerRef.current) {
                        clearTimeout(debounceTimerRef.current);
                    }

                    debounceTimerRef.current = setTimeout(() => {
                        onUpdateNotePosition(
                            change.id,
                            change.positionAbsolute?.x || 0,
                            change.positionAbsolute?.y || 0
                        );
                    }, 500);
                }
            });
        },
        [onNodesChange, onUpdateNotePosition]
    );

    // Handle canvas state changes (zoom/pan)
    const handleMove = useCallback(
        (event: any) => {
            if (event?.viewport) {
                setZoom(event.viewport.zoom);
                setPanX(event.viewport.x);
                setPanY(event.viewport.y);

                // Save canvas state
                onUpdateCanvasState({
                    zoom: event.viewport.zoom,
                    panX: event.viewport.x,
                    panY: event.viewport.y,
                });
            }
        },
        [onUpdateCanvasState]
    );

    const handleConnect: OnConnect = useCallback(
        (connection: Connection) => {
            if (!connection.source || !connection.target) return;
            if (connection.source === connection.target) return;

            onAddConnection(connection.source, connection.target);

            setEdges((currentEdges) =>
                addEdge(
                    {
                        ...connection,
                        id: `${connection.source}-${connection.target}`,
                        animated: true,
                        style: { stroke: '#ef4444', strokeWidth: 2 },
                    },
                    currentEdges
                )
            );
        },
        [onAddConnection, setEdges]
    );

    const handleEdgeClick = useCallback(
        (_event: React.MouseEvent, edge: Edge) => {
            if (window.confirm('Delete this connection?')) {
                onDeleteConnection(edge.id);
            }
        },
        [onDeleteConnection]
    );

    // Clean up debounce timer on unmount
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

    return (
        <div style={{ width: '100%', height: 'calc(100vh - 150px)' }} className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={handleNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={handleConnect}
                onEdgeClick={handleEdgeClick}
                onMove={handleMove}
                nodeTypes={nodeTypes}
                defaultViewport={{
                    x: panX,
                    y: panY,
                    zoom: zoom,
                }}
                fitView
            >
                <Background
                    color="#999"
                    gap={16}
                    style={{
                        backgroundColor: '#fafaf9',
                    }}
                    className="dark:bg-slate-900!"
                />
                <Controls />
                <MiniMap />
            </ReactFlow>

            {/* Keyboard hints */}
            <div className="absolute bottom-4 left-4 bg-white dark:bg-slate-800 rounded-lg p-3 shadow-md text-xs text-slate-600 dark:text-slate-400 z-40 pointer-events-none max-w-xs">
                <p className="font-semibold mb-1">💡 Drag notes to move • Scroll to zoom • Spacebar+drag to pan</p>
            </div>
        </div>
    );
}
