import React from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { FilePlus2, FileUp } from 'lucide-react';
import IconButton from '@/components/common/IconButton';
import PrivacyNote from '@/components/common/PrivacyNote';
import PageThumbnail from '@/components/editor/PageThumbnail';

export default function PageSidebar({ editor, onAddPdf, onExtract, onNavigate }) {
  const { pages, currentPage, actions } = editor;

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <div>
          <h2 className="text-sm font-semibold">Pages</h2>
          <p className="text-xs tabular-nums text-muted-foreground">{pages.length} total</p>
        </div>
        <div className="flex">
          <IconButton label="Insert blank page" icon={FilePlus2} onClick={() => actions.insertBlank(currentPage.id)} />
          <IconButton label="Add another PDF" icon={FileUp} onClick={onAddPdf} />
        </div>
      </div>
      <DragDropContext onDragEnd={(r) => r.destination && actions.movePage(r.source.index, r.destination.index)}>
        <Droppable droppableId="pages">
          {(drop) => (
            <div ref={drop.innerRef} {...drop.droppableProps} className="scrollbar-thin flex-1 overflow-y-auto px-2 pb-4">
              {pages.map((page, i) => (
                <Draggable key={page.id} draggableId={page.id} index={i}>
                  {(drag, snap) => (
                    <div ref={drag.innerRef} {...drag.draggableProps} {...drag.dragHandleProps} className="py-0.5">
                      <PageThumbnail
                        page={page}
                        number={i + 1}
                        selected={page.id === currentPage?.id}
                        dragging={snap.isDragging}
                        editor={editor}
                        onExtract={onExtract}
                        onSelect={() => { actions.selectPage(page.id); onNavigate?.(); }}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
              {drop.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
      <PrivacyNote className="border-t px-4 py-3" />
    </div>
  );
}