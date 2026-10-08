import React from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, X } from 'lucide-react';
import IconButton from '@/components/common/IconButton';
import { formatBytes } from '@/lib/pdf/utils';
import { cn } from '@/lib/utils';

export default function MergeFileList({ files, onReorder, onRemove }) {
  return (
    <DragDropContext onDragEnd={(r) => r.destination && onReorder(r.source.index, r.destination.index)}>
      <Droppable droppableId="merge-files">
        {(drop) => (
          <ol ref={drop.innerRef} {...drop.droppableProps} className="space-y-2" aria-label="Files to merge">
            {files.map((f, i) => (
              <Draggable key={f.id} draggableId={f.id} index={i}>
                {(drag, snap) => (
                  <li
                    ref={drag.innerRef}
                    {...drag.draggableProps}
                    className={cn('flex items-center gap-3 rounded-xl border bg-card p-3 transition-shadow', snap.isDragging && 'shadow-xl ring-1 ring-primary/30')}
                  >
                    <span {...drag.dragHandleProps} aria-label={`Reorder ${f.name}`} className="cursor-grab text-muted-foreground">
                      <GripVertical className="h-4 w-4" />
                    </span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-xs font-semibold tabular-nums text-primary">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{f.name}</p>
                      <p className="text-xs text-muted-foreground">{f.pageCount} {f.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(f.size)}</p>
                    </div>
                    <IconButton label={`Remove ${f.name}`} icon={X} onClick={() => onRemove(f.id)} />
                  </li>
                )}
              </Draggable>
            ))}
            {drop.placeholder}
          </ol>
        )}
      </Droppable>
    </DragDropContext>
  );
}