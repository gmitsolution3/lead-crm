"use client";

import {
  ArrowLeft,
  Download,
  Mail,
  MoreHorizontal,
  Plus,
  ScanSearch,
  Target,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LeadsHeaderProps {
  groupQuery: string;
  groupId?: string;
  totalLeadsCount: number;
  potentialCount: number;
  interestedCount?: number;
  overdueCount?: number;
  convertedCount?: number;
  onBack: () => void;
  onExtractMore: () => void;
  onDeleteGroup: () => void;
  onExportCSV: () => void;
  onAddLead: () => void;
  onBulkEmail?: () => void;
}

export function LeadsHeader({
  groupQuery,
  groupId,
  totalLeadsCount,
  potentialCount,
  interestedCount,
  overdueCount,
  convertedCount,
  onBack,
  onExtractMore,
  onDeleteGroup,
  onExportCSV,
  onAddLead,
  onBulkEmail,
}: LeadsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 pt-1">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="-ml-2 mb-2 text-xs text-stone-600 hover:text-botanical-900 hover:bg-oatmeal-200/60 gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Lead Directory</span>
        </Button>
        <div className="flex flex-wrap items-center gap-2 mb-1 tabular-nums">
          <Badge variant="sage" className="text-xs font-medium">
            {totalLeadsCount} {totalLeadsCount === 1 ? "lead" : "leads"}
          </Badge>
          {potentialCount > 0 && (
            <Badge
              variant="terracotta"
              className="text-xs gap-1 font-medium bg-terracotta-50 text-terracotta-900 border-terracotta-200/80"
              title={`${potentialCount} businesses in this group without a website`}
            >
              <Target className="h-3.5 w-3.5 text-terracotta-600" />
              {potentialCount} without website
            </Badge>
          )}
          {interestedCount !== undefined && interestedCount > 0 && (
            <Badge
              variant="default"
              className="text-xs font-medium bg-emerald-50 text-emerald-800 border-emerald-200"
            >
              {interestedCount} interested
            </Badge>
          )}
          {overdueCount !== undefined && overdueCount > 0 && (
            <Badge
              variant="terracotta"
              className="text-xs font-medium bg-rose-50 text-rose-800 border-rose-200"
            >
              {overdueCount} overdue
            </Badge>
          )}
          {convertedCount !== undefined && convertedCount > 0 && (
            <Badge
              variant="default"
              className="text-xs font-medium bg-green-50 text-green-900 border-green-200"
            >
              {convertedCount} converted
            </Badge>
          )}
          {groupId && (
            <span className="text-xs font-mono text-stone-500 bg-oatmeal-200/60 px-2 py-0.5 rounded-md">
              {groupId}
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-botanical-900">
          {groupQuery}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Leads collected under this search query from the extension
        </p>
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
        {onBulkEmail && (
          <Button
            variant="outline"
            size="sm"
            onClick={onBulkEmail}
            disabled={totalLeadsCount === 0}
            className="text-xs h-9 text-botanical-800 border-stone-300 gap-1.5 cursor-pointer rounded-full px-3.5 disabled:opacity-40"
          >
            <Mail className="h-3.5 w-3.5 text-botanical-700" />
            <span>Bulk Email</span>
          </Button>
        )}

        <Button
          size="sm"
          onClick={onAddLead}
          className="text-xs h-9 bg-botanical-800 hover:bg-botanical-900 text-white gap-1.5 cursor-pointer rounded-full px-4 font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Lead</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                className="h-9 w-9 border-stone-300 text-stone-600 hover:text-botanical-900 rounded-full cursor-pointer"
                title="Group actions"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={onExtractMore} className="gap-2 text-xs cursor-pointer">
              <ScanSearch className="h-3.5 w-3.5 text-terracotta-600" />
              <span>Extract More Leads</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onExportCSV}
              disabled={totalLeadsCount === 0}
              className="gap-2 text-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-sage-600" />
              <span>Export Group CSV</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDeleteGroup}
              className="gap-2 text-xs text-rose-700 focus:text-rose-800 focus:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-600" />
              <span>Delete Group</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
