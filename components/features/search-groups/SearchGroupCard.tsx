"use client";

import React from "react";
import {
  FolderKanban,
  Users,
  ArrowRight,
  Target,
  Plus,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SearchGroup } from "@/types";
import { formatDate } from "@/lib/utils";

interface SearchGroupCardProps {
  group: SearchGroup;
  leadCount: number;
  potentialCount?: number;
  onFilterByGroup: (query: string) => void;
  onAddLead?: (group: SearchGroup) => void;
  onDelete?: (group: SearchGroup) => void;
}

export function SearchGroupCard({
  group,
  leadCount,
  potentialCount = 0,
  onFilterByGroup,
  onAddLead,
  onDelete,
}: SearchGroupCardProps) {
  const potentialPct =
    leadCount > 0 ? Math.min(100, Math.round((potentialCount / leadCount) * 100)) : 0;

  return (
    <Card
      onClick={() => onFilterByGroup(group.groupId || group.query)}
      className="group relative flex flex-col justify-between rounded-xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm ring-1 ring-inset ring-stone-900/[0.02] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-botanical-400/70 cursor-pointer"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-botanical-50 text-botanical-700 border border-botanical-200/60 shrink-0">
              <FolderKanban className="h-3.5 w-3.5" />
            </div>
            <span className="text-[11px] font-mono text-stone-600 bg-oatmeal-200/60 px-2 py-0.5 rounded-md truncate">
              {group.groupId}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium border shrink-0 tabular-nums ${
              leadCount === 0
                ? "bg-stone-100 text-stone-500 border-stone-200/80"
                : potentialPct >= 50
                  ? "bg-terracotta-50 text-terracotta-800 border-terracotta-200/80"
                  : potentialCount > 0
                    ? "bg-amber-50 text-amber-800 border-amber-200/80"
                    : "bg-sage-50 text-botanical-800 border-sage-200/80"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                leadCount === 0
                  ? "bg-stone-400"
                  : potentialPct >= 50
                    ? "bg-terracotta-500"
                    : potentialCount > 0
                      ? "bg-amber-500"
                      : "bg-botanical-600"
              }`}
            />
            {leadCount === 0
              ? "Empty"
              : potentialCount > 0
                ? `${potentialCount} to pitch`
                : "All have sites"}
          </span>
        </div>

        <div className="mt-3.5">
          <h3 className="text-lg font-bold text-botanical-900 leading-snug group-hover:text-botanical-700 transition-colors line-clamp-2">
            {group.query}
          </h3>
        </div>

        <div className="mt-4 rounded-lg bg-oatmeal-100/80 border border-stone-200/70 p-3.5 space-y-3 tabular-nums">
          <div className="grid grid-cols-2 divide-x divide-stone-200/80">
            <div className="pr-3">
              <div className="text-[11px] text-stone-500">Total leads</div>
              <div className="mt-0.5 text-2xl font-semibold text-botanical-900 leading-none">
                {leadCount}
              </div>
            </div>
            <div className="pl-3">
              <div className="text-[11px] text-stone-500">No website</div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span
                  className={`text-2xl font-semibold leading-none ${
                    potentialCount > 0 ? "text-terracotta-700" : "text-stone-400"
                  }`}
                >
                  {potentialCount}
                </span>
                {leadCount > 0 && (
                  <span className="text-[11px] font-medium text-stone-500">
                    ({potentialPct}%)
                  </span>
                )}
              </div>
            </div>
          </div>

          {leadCount > 0 && (
            <div className="h-1.5 w-full rounded-full bg-sage-200/70 overflow-hidden">
              <div
                className="h-full rounded-full bg-terracotta-500 transition-all duration-300"
                style={{ width: `${potentialPct}%` }}
              />
            </div>
          )}

          <div className="pt-2 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-500">
            <span>Created {formatDate(group.createdAt)}</span>
            <span>Scraped {formatDate(group.updatedAt)}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-stone-200/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(group);
              }}
              className="h-8 w-8 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
              title={`Delete search group "${group.query}"`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
          {onAddLead && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onAddLead(group);
              }}
              className="text-xs font-medium text-stone-700 hover:text-botanical-900 border-stone-200 hover:border-stone-300 hover:bg-oatmeal-100/80 gap-1 rounded-full h-8 px-3 cursor-pointer"
              title={`Add a lead under "${group.query}"`}
            >
              <Plus className="h-3.5 w-3.5 text-stone-500" />
              <span>Add Lead</span>
            </Button>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onFilterByGroup(group.groupId || group.query);
          }}
          className="text-xs font-medium bg-botanical-800 text-white hover:bg-botanical-900 hover:text-white gap-1.5 rounded-full h-8 px-3.5 cursor-pointer"
        >
          <span>View Leads</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </div>
    </Card>
  );
}
