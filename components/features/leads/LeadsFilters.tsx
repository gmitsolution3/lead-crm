"use client";

import { type ReactNode, useState } from "react";
import {
  AlertTriangle,
  ArrowDownAZ,
  ArrowUpDown,
  ArrowUpZA,
  Ban,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  Clock,
  DollarSign,
  Filter,
  Flame,
  Globe,
  History,
  ListFilter,
  Loader2,
  MapPin,
  Phone,
  Pin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Snowflake,
  Target,
  UserCheck,
  XCircle,
  Zap,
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
  websiteFilter: "all" | "no-website" | "has-website";
  onWebsiteChange: (val: "all" | "no-website" | "has-website") => void;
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
  meta: {
    page: number;
    limit: number;
    total: number;
    totalAll?: number;
    noWebsiteCount?: number;
    hasWebsiteCount?: number;
  };
}

interface FilterOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

interface FilterConfig {
  label: string;
  value: string;
  onChange: (val: string) => void;
  defaultValue: string;
  width: string;
  icon: ReactNode;
  placeholder: string;
  items: FilterOption[];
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
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const secondaryActiveCount = [
    priorityFilter !== "all",
    followUpFilter !== "all",
    assignedToFilter !== "all",
    sourceFilter !== "all",
  ].filter(Boolean).length;

  const primarySelects: FilterConfig[] = [
    {
      label: "Outreach status",
      value: statusFilter,
      onChange: onStatusChange,
      defaultValue: "all",
      width: "sm:w-44",
      icon: <Filter className="h-3.5 w-3.5 text-botanical-700 shrink-0" />,
      placeholder: "Status: All",
      items: [
        { value: "all", label: "Status: All" },
        { value: "uncontacted", label: "Uncontacted", icon: <CircleDot className="h-3.5 w-3.5 text-stone-400" /> },
        { value: "called", label: "Called", icon: <Phone className="h-3.5 w-3.5 text-botanical-700" /> },
        { value: "call_later", label: "Call Later", icon: <Clock className="h-3.5 w-3.5 text-amber-600" /> },
        { value: "interested", label: "Interested", icon: <Flame className="h-3.5 w-3.5 text-terracotta-600" /> },
        { value: "not_interested", label: "Not Interested", icon: <Ban className="h-3.5 w-3.5 text-stone-500" /> },
        { value: "converted", label: "Converted", icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" /> },
        { value: "invalid", label: "Invalid", icon: <XCircle className="h-3.5 w-3.5 text-rose-600" /> },
      ],
    },
    {
      label: "Sort order",
      value: sortBy,
      onChange: onSortByChange,
      defaultValue: "default",
      width: "sm:w-52",
      icon: <ArrowUpDown className="h-3.5 w-3.5 text-stone-600 shrink-0" />,
      placeholder: "Sort Order",
      items: [
        { value: "default", label: "Default (Source Priority)", icon: <ListFilter className="h-3.5 w-3.5 text-stone-500" /> },
        { value: "newest", label: "Newest Captured First", icon: <Clock className="h-3.5 w-3.5 text-botanical-700" /> },
        { value: "oldest", label: "Oldest Captured First", icon: <History className="h-3.5 w-3.5 text-stone-500" /> },
        { value: "followup_asc", label: "Follow-Up (Soonest First)", icon: <CalendarClock className="h-3.5 w-3.5 text-amber-600" /> },
        { value: "priority_desc", label: "Priority (High to Low)", icon: <Flame className="h-3.5 w-3.5 text-terracotta-600" /> },
        { value: "deal_desc", label: "Deal Value (High to Low)", icon: <DollarSign className="h-3.5 w-3.5 text-emerald-700" /> },
        { value: "name_asc", label: "Business Name (A - Z)", icon: <ArrowDownAZ className="h-3.5 w-3.5 text-stone-600" /> },
        { value: "name_desc", label: "Business Name (Z - A)", icon: <ArrowUpZA className="h-3.5 w-3.5 text-stone-600" /> },
      ],
    },
  ];

  const secondarySelects: FilterConfig[] = [
    {
      label: "Priority",
      value: priorityFilter,
      onChange: onPriorityChange,
      defaultValue: "all",
      width: "sm:w-36",
      icon: <Flame className="h-3.5 w-3.5 text-terracotta-600 shrink-0" />,
      placeholder: "Priority: All",
      items: [
        { value: "all", label: "Priority: All" },
        { value: "high", label: "High Priority", icon: <Flame className="h-3.5 w-3.5 text-terracotta-600" /> },
        { value: "medium", label: "Medium", icon: <Zap className="h-3.5 w-3.5 text-amber-600" /> },
        { value: "low", label: "Low Priority", icon: <Snowflake className="h-3.5 w-3.5 text-stone-400" /> },
      ],
    },
    {
      label: "Follow-up schedule",
      value: followUpFilter,
      onChange: onFollowUpChange,
      defaultValue: "all",
      width: "sm:w-44",
      icon: <Calendar className="h-3.5 w-3.5 text-sage-600 shrink-0" />,
      placeholder: "Follow-Up: All",
      items: [
        { value: "all", label: "Follow-Up: All" },
        { value: "overdue", label: "Overdue Follow-ups", icon: <AlertTriangle className="h-3.5 w-3.5 text-rose-600" /> },
        { value: "today", label: "Due Today", icon: <CalendarCheck className="h-3.5 w-3.5 text-terracotta-600" /> },
        { value: "upcoming", label: "Upcoming", icon: <CalendarClock className="h-3.5 w-3.5 text-sage-600" /> },
        { value: "has-followup", label: "Has Follow-up Set", icon: <Pin className="h-3.5 w-3.5 text-botanical-700" /> },
        { value: "no-followup", label: "No Follow-up" },
      ],
    },
    {
      label: "Dealt by",
      value: assignedToFilter,
      onChange: onAssignedToChange,
      defaultValue: "all",
      width: "sm:w-40",
      icon: <UserCheck className="h-3.5 w-3.5 text-botanical-700 shrink-0" />,
      placeholder: "Dealt By: All",
      items: [
        { value: "all", label: "Dealt By: All" },
        { value: "me", label: "Assigned to Me", icon: <UserCheck className="h-3.5 w-3.5 text-botanical-700" /> },
      ],
    },
    {
      label: "Platform source",
      value: sourceFilter,
      onChange: onSourceChange,
      defaultValue: "all",
      width: "sm:w-44",
      icon: <Globe className="h-3.5 w-3.5 text-sage-600 shrink-0" />,
      placeholder: "Lead Source",
      items: [
        { value: "all", label: "Source: All Platforms", icon: <Globe className="h-3.5 w-3.5 text-stone-400" /> },
        ...uniqueSources.map((src) => ({
          value: src,
          label: src,
          icon: src.toLowerCase().includes("map")
            ? <MapPin className="h-3.5 w-3.5 text-botanical-700" />
            : <Globe className="h-3.5 w-3.5 text-sage-600" />,
        })),
      ],
    },
  ];

  const renderSelect = (f: FilterConfig) => (
    <div key={f.label} className={`flex flex-col gap-1.5 w-full ${f.width}`}>
      <label className="text-xs font-medium text-stone-500">{f.label}</label>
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
          {f.items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              <span className="inline-flex items-center gap-2">
                {item.icon}
                <span>{item.label}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="rounded-xl border border-stone-200/80 bg-[#FCFBF8] p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="w-full sm:max-w-md">
          <label className="block text-xs font-medium text-stone-500 mb-1.5">
            Search leads
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <Input
              value={tableSearch}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search leads"
              className="h-9 pl-8 pr-8 text-xs bg-oatmeal-100/60 border-stone-200 rounded-lg"
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400 animate-spin" />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 tabular-nums self-end sm:self-auto pb-1">
          {loading ? (
            <span className="flex items-center gap-1.5 text-sage-700">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Syncing leads</span>
            </span>
          ) : (
            <span>
              Showing{" "}
              <strong className="font-medium text-botanical-900">
                {meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1}-
                {Math.min(meta.page * meta.limit, meta.total)}
              </strong>{" "}
              of {meta.total} leads
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 pt-3 border-t border-stone-200/70">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-stone-500">
            Website opportunity
          </label>
          <div className="flex items-center gap-1 bg-oatmeal-200/70 p-1 rounded-lg border border-stone-200/80 tabular-nums">
            <button
              type="button"
              onClick={() => onWebsiteChange("all")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                websiteFilter === "all"
                  ? "bg-white text-botanical-900 shadow-2xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              All ({meta.totalAll ?? meta.total})
            </button>
            <button
              type="button"
              onClick={() => onWebsiteChange("no-website")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                websiteFilter === "no-website"
                  ? "bg-terracotta-600 text-white shadow-2xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Target
                className={`h-3.5 w-3.5 shrink-0 ${
                  websiteFilter === "no-website" ? "text-white" : "text-terracotta-600"
                }`}
              />
              <span>No Website ({meta.noWebsiteCount ?? 0})</span>
            </button>
            <button
              type="button"
              onClick={() => onWebsiteChange("has-website")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                websiteFilter === "has-website"
                  ? "bg-white text-botanical-900 shadow-2xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              With Website ({meta.hasWebsiteCount ?? 0})
            </button>
          </div>
        </div>

        {primarySelects.map(renderSelect)}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowMoreFilters((v) => !v)}
          className="h-9 text-xs text-stone-700 border-stone-200 rounded-full px-3.5 gap-1.5 cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-stone-500" />
          <span>More filters</span>
          {secondaryActiveCount > 0 && (
            <span className="ml-0.5 rounded-full bg-botanical-800 text-white px-1.5 text-[10px] tabular-nums">
              {secondaryActiveCount}
            </span>
          )}
        </Button>

        {hasActiveFilters && (
          <div className="ml-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="h-9 text-xs text-stone-500 hover:text-stone-800 gap-1.5 rounded-full cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-stone-400" />
              <span>Reset</span>
            </Button>
          </div>
        )}
      </div>

      {(showMoreFilters || secondaryActiveCount > 0) && (
        <div className="flex flex-wrap items-end gap-3 pt-3 border-t border-stone-200/60">
          {secondarySelects.map(renderSelect)}
        </div>
      )}
    </div>
  );
}
