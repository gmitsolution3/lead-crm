"use client";

import {
  ArrowUpDown,
  Calendar,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SearchGroupFiltersProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  potentialFilter: string;
  onPotentialChange: (val: string) => void;
  sizeFilter: string;
  onSizeChange: (val: string) => void;
  dateRange: string;
  onDateRangeChange: (val: string) => void;
  sortBy: string;
  onSortByChange: (val: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  isLoading: boolean;
  meta: { page: number; limit: number; total: number };
}

export function SearchGroupFilters({
  searchQuery,
  onSearchChange,
  potentialFilter,
  onPotentialChange,
  sizeFilter,
  onSizeChange,
  dateRange,
  onDateRangeChange,
  sortBy,
  onSortByChange,
  hasActiveFilters,
  onResetFilters,
  isLoading,
  meta,
}: SearchGroupFiltersProps) {
  const filters = [
    {
      label: "Target opportunity",
      value: potentialFilter,
      onChange: onPotentialChange,
      defaultValue: "all",
      width: "sm:w-52",
      icon: <Target className="h-3.5 w-3.5 text-terracotta-600 shrink-0" />,
      placeholder: "Client opportunity",
      items: [
        ["all", "Opportunity: All Groups"],
        ["has_potential", "Has Potential Clients (No Website)"],
        ["high_potential", "High Opportunity (5+ Leads)"],
        ["no_potential", "No Potential Clients (All Have Websites)"],
      ],
    },
    {
      label: "Lead volume",
      value: sizeFilter,
      onChange: onSizeChange,
      defaultValue: "all",
      width: "sm:w-44",
      icon: <Layers className="h-3.5 w-3.5 text-botanical-700 shrink-0" />,
      placeholder: "Group size",
      items: [
        ["all", "Volume: All Sizes"],
        ["has_leads", "Has Leads (>0)"],
        ["10_plus", "10+ Leads"],
        ["50_plus", "50+ Leads"],
        ["empty", "Empty Groups (0 Leads)"],
      ],
    },
    {
      label: "Extraction date",
      value: dateRange,
      onChange: onDateRangeChange,
      defaultValue: "all",
      width: "sm:w-40",
      icon: <Calendar className="h-3.5 w-3.5 text-sage-600 shrink-0" />,
      placeholder: "Extraction date",
      items: [
        ["all", "Date: All Time"],
        ["today", "Today"],
        ["7d", "Last 7 Days"],
        ["30d", "Last 30 Days"],
      ],
    },
    {
      label: "Sort order",
      value: sortBy,
      onChange: onSortByChange,
      defaultValue: "newest",
      width: "sm:w-52",
      icon: <ArrowUpDown className="h-3.5 w-3.5 text-stone-600 shrink-0" />,
      placeholder: "Sort groups",
      items: [
        ["newest", "Sort: Recently Extracted (Default)"],
        ["most_leads", "Sort: Most Leads"],
        ["least_leads", "Sort: Least Leads"],
        ["most_potential", "Sort: Most Potential Clients"],
        ["query_asc", "Sort: Query (A - Z)"],
        ["query_desc", "Sort: Query (Z - A)"],
        ["oldest", "Sort: Oldest Extracted"],
      ],
    },
  ];

  return (
    <div className="rounded-xl border border-stone-200/80 bg-[#FCFBF8] p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="w-full sm:max-w-md">
          <label className="block text-xs font-medium text-stone-500 mb-1.5">
            Search groups
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search groups or IDs"
              className="h-9 pl-8 pr-8 text-xs bg-oatmeal-100/60 border-stone-200 rounded-lg"
            />
            {isLoading && (
              <Loader2 className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400 animate-spin" />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 tabular-nums self-end sm:self-auto pb-1">
          {isLoading ? (
            <span className="flex items-center gap-1.5 text-sage-700">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Syncing groups</span>
            </span>
          ) : (
            <span>
              Showing{" "}
              <strong className="font-medium text-botanical-900">
                {meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1}-
                {Math.min(meta.page * meta.limit, meta.total)}
              </strong>{" "}
              of {meta.total} groups
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 pt-3 border-t border-stone-200/70">
        {filters.map((f) => (
          <div key={f.label} className={`flex flex-col gap-1.5 w-full ${f.width}`}>
            <label className="text-xs font-medium text-stone-500">
              {f.label}
            </label>
            <Select
              value={f.value}
              onValueChange={(val) => f.onChange(val || f.defaultValue)}
            >
              <SelectTrigger className="h-9 text-xs bg-oatmeal-100/60 border-stone-200 text-stone-700 rounded-lg">
                <div className="flex items-center gap-1.5">
                  {f.icon}
                  <SelectValue placeholder={f.placeholder} />
                </div>
              </SelectTrigger>
              <SelectContent>
                {f.items.map(([val, text]) => (
                  <SelectItem key={val} value={val}>
                    {text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        {hasActiveFilters && (
          <div className="ml-auto pb-0.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="h-9 text-xs text-stone-500 hover:text-stone-800 gap-1.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-stone-400" />
              <span>Reset Filters</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
