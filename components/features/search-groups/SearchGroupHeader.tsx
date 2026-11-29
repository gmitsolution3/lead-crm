"use client";

import { FolderKanban, Plus, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SearchGroupHeaderProps {
  totalGroups: number;
  potentialClientsCount: number;
  onAddLead: () => void;
}

export function SearchGroupHeader({
  totalGroups,
  potentialClientsCount,
  onAddLead,
}: SearchGroupHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Data Repository
          </span>
          <Badge variant="sage" className="text-[10px]">
            {totalGroups} {totalGroups === 1 ? "group" : "groups"}
          </Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-botanical-900">
          Lead Directory
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Browse and manage lead extraction groups captured by your browser
          extension. Click any group to view its leads.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
        {potentialClientsCount > 0 && (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-terracotta-100 text-terracotta-900 border border-terracotta-200/90 shadow-2xs"
            title={`${potentialClientsCount} leads on this page do not have a website (ideal outreach targets)`}
          >
            <Target className="h-3.5 w-3.5 text-terracotta-600" />
            <span>{potentialClientsCount} Potential on this page</span>
          </span>
        )}

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-oatmeal-200/80 text-stone-700 border border-stone-200/80">
          <FolderKanban className="h-3.5 w-3.5 text-stone-500" />
          <span>{totalGroups} Filtered Groups</span>
        </div>

        <Button
          size="sm"
          onClick={onAddLead}
          className="text-xs h-9 bg-botanical-800 hover:bg-botanical-900 text-white gap-1.5 cursor-pointer rounded-xl shadow-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Lead</span>
        </Button>
      </div>
    </div>
  );
}
