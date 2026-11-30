import React from "react";

interface SidebarHeaderProps {
  isCollapsed?: boolean;
}

export function SidebarHeader({ isCollapsed = false }: SidebarHeaderProps) {
  if (isCollapsed) {
    return (
      <div className="flex h-18 items-center justify-center border-b border-stone-200/80 px-2 py-4 shrink-0">
        <img
          src="/app-icon-256x256.png"
          alt="GM Lead Generator"
          className="h-10 w-10 rounded-xl object-contain shadow-sm"
        />
      </div>
    );
  }

  return (
    <div className="flex h-18 items-center gap-3 border-b border-stone-200/80 px-6 py-4 shrink-0 overflow-hidden">
      <img
        src="/app-icon-256x256.png"
        alt="GM Lead Generator"
        className="h-10 w-10 rounded-xl object-contain shadow-sm shrink-0"
      />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 truncate">
          <span className="text-lg font-bold tracking-tight text-botanical-900">
            GM
          </span>
          <span className="text-xs font-medium text-terracotta-600 truncate">
            Lead Generator
          </span>
        </div>
        <p className="text-xs text-stone-500 truncate">Lead Extraction System</p>
      </div>
    </div>
  );
}
