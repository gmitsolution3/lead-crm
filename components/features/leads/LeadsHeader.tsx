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
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Search Group Dataset
          </span>
          <Badge variant="sage" className="text-[10px]">
            {totalLeadsCount} {totalLeadsCount === 1 ? "lead" : "leads"}
          </Badge>
          {potentialCount > 0 && (
            <Badge
              variant="terracotta"
              className="text-[10px] gap-1 font-semibold bg-terracotta-100 text-terracotta-800 border-terracotta-200"
              title={`${potentialCount} businesses in this group without a website`}
            >
              <Target className="h-2.5 w-2.5 text-terracotta-600" />
              {potentialCount} Potential {potentialCount === 1 ? "Client" : "Clients"} (No Website)
            </Badge>
          )}
          {interestedCount !== undefined && interestedCount > 0 && (
            <Badge
              variant="default"
              className="text-[10px] gap-1 font-semibold bg-emerald-100 text-emerald-800 border-emerald-300"
            >
              🔥 {interestedCount} Interested
            </Badge>
          )}
          {overdueCount !== undefined && overdueCount > 0 && (
            <Badge
              variant="terracotta"
              className="text-[10px] gap-1 font-semibold bg-rose-100 text-rose-800 border-rose-300 animate-pulse"
            >
              ⚠️ {overdueCount} Overdue Follow-up
            </Badge>
          )}
          {convertedCount !== undefined && convertedCount > 0 && (
            <Badge
              variant="default"
              className="text-[10px] gap-1 font-semibold bg-green-100 text-green-900 border-green-300"
            >
              🎉 {convertedCount} Converted
            </Badge>
          )}
          {groupId && (
            <span className="text-xs text-stone-400 bg-oatmeal-200/70 px-2 py-0.5 rounded-md">
              {groupId}
            </span>
          )}
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-botanical-900">
          &ldquo;{groupQuery}&rdquo;
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Extracted leads collected under this search query from your browser extension.
        </p>
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
        {onBulkEmail && (
          <Button
            variant="outline"
            size="sm"
            onClick={onBulkEmail}
            disabled={totalLeadsCount === 0}
            className="text-xs h-9 text-botanical-800 border-stone-300 gap-1.5 cursor-pointer rounded-xl disabled:opacity-40"
          >
            <Mail className="h-3.5 w-3.5 text-botanical-700" />
            <span>Bulk Email</span>
          </Button>
        )}

        <Button
          size="sm"
          onClick={onAddLead}
          className="text-xs h-9 bg-botanical-800 hover:bg-botanical-900 text-white gap-1.5 cursor-pointer rounded-xl shadow-xs font-semibold"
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
                className="h-9 w-9 border-stone-300 text-stone-600 hover:text-botanical-900 rounded-xl cursor-pointer"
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
