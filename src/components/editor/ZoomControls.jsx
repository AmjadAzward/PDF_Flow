import React from 'react';
import { Maximize, MoveHorizontal, ZoomIn, ZoomOut } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import IconButton from '@/components/common/IconButton';
import { ZOOM_LEVELS } from '@/lib/pdf/config';
import { cn } from '@/lib/utils';

export default function ZoomControls({ zoom, className }) {
  return (
    <div className={cn('items-center gap-0.5', className)}>
      <IconButton label="Zoom out" shortcut="Ctrl −" icon={ZoomOut} onClick={zoom.zoomOut} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="Zoom level" className="h-8 min-w-[56px] rounded-lg px-2 text-xs font-medium tabular-nums transition-colors hover:bg-accent">
            {Math.round(zoom.scale * 100)}%
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-36">
          {ZOOM_LEVELS.map((l) => (
            <DropdownMenuItem key={l} onClick={() => zoom.set(l)} className="text-[13px] tabular-nums">{l * 100}%</DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={zoom.fitWidth} className="text-[13px]">Fit width</DropdownMenuItem>
          <DropdownMenuItem onClick={zoom.fitPage} className="text-[13px]">Fit page</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <IconButton label="Zoom in" shortcut="Ctrl +" icon={ZoomIn} onClick={zoom.zoomIn} />
      <IconButton label="Fit width" icon={MoveHorizontal} active={zoom.mode === 'fit-width'} onClick={zoom.fitWidth} />
      <IconButton label="Fit page" icon={Maximize} active={zoom.mode === 'fit-page'} onClick={zoom.fitPage} />
    </div>
  );
}