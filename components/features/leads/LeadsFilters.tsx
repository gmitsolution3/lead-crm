"use client";

import {
  ArrowUpDown,
  Calendar,
  Filter,
  Flame,
  Globe,
  Loader2,
  RotateCcw,
  Search,
  UserCheck,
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

interface LeadsFiltersProps {
  tableSearch: string;
  onSearchChange: (val: string) => void;
  websiteFilter: "all" | "no_website" | "has_website";
  onWebsiteChange: (val: "all" | "no_website" | "has_website") => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  priorityFilter: string;
  onPriorityChange: (val: string) => void;
  followUpFilter: string;
  onFollowUpChange: (val: string) => void;
  assignedToFilter: string;
  onAssignedToChange: (val: string) => void;
  sourceFilter: string;
  onSourceChange: (val: string) => void;
  sortBy: string;
  onSortByChange: (val: string) => void;
  uniqueSources: string[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  loading: boolean;
  meta: { page: number; limit: number; total: number };
}

export function LeadsFilters({
  tableSearch,
  onSearchChange,
  websiteFilter,
  onWebsiteChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  followUpFilter,
  onFollowUpChange,
  assignedToFilter,
  onAssignedToChange,
  sourceFilter,
  onSourceChange,
  sortBy,
  onSortByChange,
  uniqueSources,
  hasActiveFilters,
  onResetFilters,
  loading,
  meta,
}: LeadsFiltersProps) {
  const selectFilters = [
    {
      label: "Outreach Status",
      value: statusFilter,
      onChange: onStatusChange,
      defaultValue: "all",
      width: "min-w-[155px]",
      icon: <Filter className="h-3 w-3 text-botanical-700 shrink-0" />,
      placeholder: "Status",
      items: [
        ["all", "Status: All"],
        ["new", "🆕 New"],
        ["contacted", "📞 Contacted"],
        ["interested", "🔥 Interested"],
        ["follow_up", "📅 Follow-Up"],
        ["converted", "🎉 Converted"],
        ["not_interested", "❌ Not Interested"],
        ["bad_lead", "🗑️ Bad Lead"],
      ],
    },
    {
      label: "Priority",
      value: priorityFilter,
      onChange: onPriorityChange,
      defaultValue: "all",
      width: "min-w-[140px]",
      icon: <Flame className="h-3 w-3 text-amber-500 shrink-0" />,
      placeholder: "Priority",
      items: [
        ["all", "Priority: All"],
        ["high", "🔴 High"],
        ["medium", "🟡 Medium"],
        ["low", "⚪ Low"],
      ],
    },
    {
      label: "Follow-Up Schedule",
      value: followUpFilter,
      onChange: onFollowUpChange,
      defaultValue: "all",
      width: "min-w-[155px]",
      icon: <Calendar className="h-3 w-3 text-amber-600 shrink-0" />,
      placeholder: "Follow-up",
      items: [
        ["all", "Follow-Up: All"],
        ["overdue", "⚠️ Overdue"],
        ["today", "📅 Due Today"],
        ["upcoming", "🔜 Upcoming"],
        ["none", "No Schedule"],
      ],
    },
    {
      label: "Dealt By",
      value: assignedToFilter,
      onChange: onAssignedToChange,
      defaultValue: "all",
      width: "min-w-[145px]",
      icon: <UserCheck className="h-3 w-3 text-botanical-700 shrink-0" />,
      placeholder: "Dealt By",
      items: [
        ["all", "Owner: Everyone"],
        ["me", "👤 My Leads"],
        ["unassigned", "Unassigned"],
      ],
    },
    {
      label: "Platform Source",
      value: sourceFilter,
      onChange: onSourceChange,
      defaultValue: "all",
      width: "min-w-[145px]",
      icon: <Globe className="h-3 w-3 text-sage-600 shrink-0" />,
      placeholder: "Source",
      items: [
        ["all", "Source: All"],
        ...uniqueSources.map((src) => [src, src] as [string, string]),
      ],
    },
    {
      label: "Sort Order",
      value: sortBy,
      onChange: onSortByChange,
      defaultValue: "newest",
      width: "min-w-[195px]",
      icon: <ArrowUpDown className="h-3 w-3 text-stone-500 shrink-0" />,
      placeholder: "Sort By",
      items: [
        ["newest", "Sort: Newest Extracted"],
        ["followUp_asc", "Sort: Follow-Up Soonest"],
        ["priority_desc", "Sort: Highest Priority"],
        ["rating_desc", "Sort: Highest Rating"],
        ["reviews_desc", "Sort: Most Reviews"],
        ["name_asc", "Sort: Name (A - Z)"],
        ["name_desc", "Sort: Name (Z - A)"],
        ["oldest", "Sort: Oldest Extracted"],
      ],
    },
  ];

  return (
    <div className="p-4 sm:p-5 border-b border-stone-200/80 space-y-4">
      {/* Top Row: Search Input and Status Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="w-full sm:max-w-md">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
            Search Dataset
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <Input
              value={tableSearch}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search business name, email, phone, or address..."
              className="h-9 pl-8 pr-8 text-xs bg-oatmeal-100/60 border-stone-200"
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400 animate-spin" />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 self-end sm:self-auto pt-2 sm:pt-4">
          {loading ? (
            <span className="flex items-center gap-1.5 text-sage-700">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Syncing dataset...</span>
            </span>
          ) : (
            <span>
              Showing{" "}
              <strong className="text-botanical-900">
                {meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1}-
                {Math.min(meta.page * meta.limit, meta.total)}
              </strong>{" "}
              of {meta.total} leads
            </span>
          )}
        </div>
      </div>

      {/* Bottom Row: Labeled Filters */}
      <div className="flex flex-wrap items-end gap-3 pt-3 border-t border-stone-200/70">
        {/* Website Status Quick Tabs */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
            Website Status
          </label>
          <div className="flex items-center gap-1 bg-oatmeal-200/70 p-1 rounded-xl border border-stone-200/80">
            {(
              [
                ["all", "All Leads", "bg-white text-botanical-900 shadow-2xs"],
                ["no_website", "Potential (No Website)", "bg-terracotta-500 text-white shadow-2xs"],
                ["has_website", "Has Website", "bg-white text-botanical-900 shadow-2xs"],
              ] as const
            ).map(([val, label, activeCls]) => (
              <button
                key={val}
                type="button"
                onClick={() => onWebsiteChange(val)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  websiteFilter === val
                    ? activeCls
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {selectFilters.map((f) => (
          <div key={f.label} className={`flex flex-col gap-1 w-full sm:w-auto ${f.width}`}>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
              {f.label}
            </label>
            <Select
              value={f.value}
              onValueChange={(val) => f.onChange(val || f.defaultValue)}
            >
              <SelectTrigger className="h-9 text-xs bg-oatmeal-100/60 border-stone-200 text-stone-700 rounded-xl">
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
