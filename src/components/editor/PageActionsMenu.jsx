import React from 'react';
import { Copy, Download, FilePlus2, MoreHorizontal, RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export default function PageActionsMenu({ page, number, editor, onExtract, className }) {
  const { actions, pages } = editor;
  const items = [
    { label: 'Rotate left', icon: RotateCcw, run: () => actions.rotatePage(page.id, -90) },
    { label: 'Rotate right', icon: RotateCw, run: () => actions.rotatePage(page.id, 90) },
    { label: 'Duplicate', icon: Copy, run: () => actions.duplicatePage(page.id) },
    { label: 'Extract page', icon: Download, run: () => onExtract(page, number) },
    { label: 'Insert blank after', icon: FilePlus2, run: () => actions.insertBlank(page.id) },
  ];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Actions for page ${number}`}
          onClick={(e) => e.stopPropagation()}
          className={cn('grid h-7 w-7 place-items-center rounded-lg border bg-card/95 text-muted-foreground shadow-sm backdrop-blur transition hover:text-foreground focus-visible:opacity-100', className)}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="right" className="w-48">
        {items.map(({ label, icon: Icon, run }) => (
          <DropdownMenuItem key={label} onClick={run} className="gap-2.5 text-[13px]">
            <Icon className="h-4 w-4 text-muted-foreground" /> {label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={pages.length <= 1}
          onClick={() => actions.deletePage(page.id)}
          className="gap-2.5 text-[13px] text-destructive focus:text-destructive"
        >
          <Trash2 className="h-4 w-4" /> Delete page
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}