"use client";

import { Plus, Target, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SearchGroupHeaderProps {
  totalGroups: number;
  potentialClientsCount: number;
  onAddLead: () => void;
  onUploadLeads?: () => void;
}

export function SearchGroupHeader({
  totalGroups: _totalGroups,
  potentialClientsCount,
  onAddLead,
  onUploadLeads,
}: SearchGroupHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-botanical-900">
          Lead Directory
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Browse and open Google Maps search groups captured by the extension
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
        {potentialClientsCount > 0 && (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium tabular-nums bg-terracotta-50 text-terracotta-900 border border-terracotta-200/80"
            title={`${potentialClientsCount} leads on this page do not have a website`}
          >
            <Target className="h-3.5 w-3.5 text-terracotta-600" />
            <span>{potentialClientsCount} without website</span>
          </span>
        )}

        {onUploadLeads && (
          <Button
            size="sm"
            variant="outline"
            onClick={onUploadLeads}
            className="text-xs h-9 bg-[#FCFBF8] hover:bg-oatmeal-100 text-botanical-900 border-stone-200 gap-1.5 cursor-pointer rounded-full font-medium px-4"
          >
            <Upload className="h-3.5 w-3.5 text-botanical-700" />
            <span>Upload CSV / XML</span>
          </Button>
        )}

        <Button
          size="sm"
          onClick={onAddLead}
          className="text-xs h-9 bg-botanical-800 hover:bg-botanical-900 text-white gap-1.5 cursor-pointer rounded-full font-medium px-4"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Lead</span>
        </Button>
      </div>
    </div>
  );
}
