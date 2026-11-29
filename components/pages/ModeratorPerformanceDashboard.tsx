"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import {
  ArrowLeft,
  Award,
  Ban,
  CalendarClock,
  CheckCircle2,
  Clock,
  DollarSign,
  Flame,
  HelpCircle,
  Loader2,
  Mail,
  Phone,
  PhoneCall,
  Target,
  TrendingUp,
  Trophy,
  UserX,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LeadDetailSheet } from "@/components/features/leads/LeadDetailSheet";
import { useFetch } from "@/hooks";
import { formatDate } from "@/lib/utils";
import type { Lead } from "@/types";

type Timeframe = "today" | "7d" | "1m" | "3m" | "6m" | "1y";

const TIMEFRAME_OPTIONS: Array<{ value: Timeframe; label: string }> = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 Days" },
  { value: "1m", label: "1 Month" },
  { value: "3m", label: "3 Months" },
  { value: "6m", label: "6 Months" },
  { value: "1y", label: "1 Year" },
];

interface ModeratorPerformanceDashboardProps {
  userId: string;
}

export default function ModeratorPerformanceDashboard({
  userId,
}: ModeratorPerformanceDashboardProps) {
  const router = useRouter();
  const [timeframe, setTimeframe] = useState<Timeframe>("7d");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  const { data: response, isLoading, refetch } = useFetch<any>(
    `/dashboard/admin/moderator/${userId}`,
    { timeframe },
  );

  const perf = response?.data;
  const moderator = perf?.moderator || {
    userId,
    name: "Moderator",
    email: "",
    createdAt: null,
    banned: false,
  };
  const today = perf?.today || {
    target: 25,
    meaningfulContacts: 0,
    attempts: 0,
    reachRate: 0,
    progressPercent: 0,
    isTargetMet: false,
  };
  const periodSummary = perf?.periodSummary || {
    totalPeriodTarget: 0,
    totalMeaningful: 0,
    totalAttempts: 0,
    reachRate: 0,
    targetCompletionRate: 0,
    daysTargetMet: 0,
    totalActiveBuckets: 0,
  };
  const outcome = perf?.outcomeBreakdown || {
    called: 0,
    callLater: 0,
    interested: 0,
    converted: 0,
    notInterested: 0,
    invalid: 0,
    wonDealValue: 0,
    upcomingFollowUps: 0,
    overdueFollowUps: 0,
  };
  const trend = perf?.trend || {
    timeframe,
    maxBucketValue: 25,
    buckets: [],
  };
  const recentLeads: Lead[] = perf?.recentLeads || [];

  const rating = perf?.performanceRating || "below_average";
  const ratingBadge =
    rating === "good"
      ? {
          label: "Good Performance",
          className:
            "bg-emerald-100 text-emerald-900 border-emerald-300",
        }
      : rating === "average"
        ? {
            label: "Average Performance",
            className:
              "bg-amber-100 text-amber-900 border-amber-300",
          }
        : {
            label: "Below Average",
            className:
              "bg-rose-100 text-rose-900 border-rose-300",
          };

  return (
    <div className="space-y-6 animate-fade-in pb-16 font-sans">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-stone-200/80 pb-5">
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.push("/")}
            className="h-8 text-xs border-stone-200 text-stone-700 hover:text-botanical-900 rounded-xl gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Admin Overview</span>
          </Button>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="h-11 w-11 rounded-2xl bg-botanical-800 text-paper flex items-center justify-center font-bold text-base uppercase shadow-xs">
              {moderator.name ? moderator.name.charAt(0) : "M"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-botanical-900">
                  {moderator.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ratingBadge.className}`}
                >
                  <Award className="h-3 w-3" />
                  {ratingBadge.label}
                </span>
                <button
                  type="button"
                  onClick={() => setIsRatingModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-paper hover:bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600 hover:text-botanical-900 cursor-pointer transition-colors"
                  title="See how this performance rating is calculated"
                >
                  <HelpCircle className="h-3 w-3" />
                  <span>Why this rating?</span>
                </button>
              </div>
              <p className="text-xs text-stone-500 flex flex-wrap items-center gap-2 mt-0.5">
                <span>{moderator.email || "No email"}</span>
                {moderator.createdAt && (
                  <>
                    <span>•</span>
                    <span>Joined {formatDate(moderator.createdAt)}</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Timeframe Selector */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-oatmeal-200/70 p-1 border border-stone-200/80 self-start lg:self-end">
          {TIMEFRAME_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTimeframe(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeframe === opt.value
                  ? "bg-paper text-botanical-900 shadow-xs border border-stone-200/80"
                  : "text-stone-600 hover:text-botanical-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && !perf ? (
        <div className="flex items-center justify-center py-20 text-xs text-stone-500 gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-botanical-700" />
          <span>Loading moderator KPI analytics...</span>
        </div>
      ) : (
        <>
          {/* 1. 4 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Today's Quota */}
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-botanical-700">
                  Today&apos;s Quota
                </span>
                <Target className="h-4 w-4 text-botanical-700" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-botanical-900">
                    {today.meaningfulContacts}
                  </span>
                  <span className="text-xs font-semibold text-stone-400">
                    / {today.target} goal
                  </span>
                </div>
                <p
                  className={`text-[11px] font-semibold mt-0.5 ${
                    today.isTargetMet ? "text-emerald-700" : "text-terracotta-700"
                  }`}
                >
                  {today.progressPercent}% completed today (
                  {today.attempts} dialed)
                </p>
              </div>
              <div className="w-full bg-oatmeal-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    today.isTargetMet ? "bg-botanical-700" : "bg-terracotta-500"
                  }`}
                  style={{ width: `${today.progressPercent}%` }}
                />
              </div>
            </Card>

            {/* Period Target Fulfillment */}
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-terracotta-700">
                  Period Fulfillment
                </span>
                <CheckCircle2 className="h-4 w-4 text-terracotta-600" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-botanical-900">
                    {periodSummary.totalMeaningful}
                  </span>
                  <span className="text-xs font-semibold text-stone-400">
                    / {periodSummary.totalPeriodTarget} target
                  </span>
                </div>
                <p className="text-[11px] text-stone-600 font-medium mt-0.5">
                  {periodSummary.targetCompletionRate}% fulfillment •{" "}
                  <strong>{periodSummary.daysTargetMet}</strong> /{" "}
                  {periodSummary.totalActiveBuckets} periods met
                </p>
              </div>
            </Card>

            {/* Dial Effort & Reach Rate */}
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-stone-600">
                  Dial Effort &amp; Reach
                </span>
                <PhoneCall className="h-4 w-4 text-botanical-700" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-botanical-900">
                    {periodSummary.totalAttempts}
                  </span>
                  <span className="text-xs font-semibold text-stone-400">
                    dialed
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                  {periodSummary.reachRate}% meaningful reach rate
                </p>
              </div>
            </Card>

            {/* Conversions & Revenue */}
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-emerald-700">
                  Conversions Won
                </span>
                <DollarSign className="h-4 w-4 text-emerald-700" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-botanical-900">
                    {outcome.converted}
                  </span>
                  <span className="text-xs font-semibold text-stone-400">
                    deals won
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                  ${(outcome.wonDealValue || 0).toLocaleString()} closed value
                </p>
              </div>
            </Card>
          </div>

          {/* 2. Outreach Trend Chart */}
          <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-botanical-700" />
                <h3 className="font-serif text-base font-bold text-botanical-900">
                  Meaningful Contacts vs. Target Trend
                </h3>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-botanical-700" />
                  Target Met
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-terracotta-500" />
                  Below Target
                </span>
              </div>
            </div>

            <div className="flex items-end justify-between gap-1.5 h-52 border-b border-stone-200/90 pb-2 pt-10 overflow-x-auto">
              {(trend.buckets || []).map((bucket: any) => {
                const barHeightPercent = Math.min(
                  100,
                  Math.max(
                    6,
                    Math.round((bucket.count / (trend.maxBucketValue || 1)) * 100),
                  ),
                );
                return (
                  <div
                    key={bucket.key}
                    title={bucket.tooltipText}
                    className="flex-1 min-w-[20px] flex flex-col items-center h-full justify-end group relative cursor-pointer"
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none whitespace-nowrap bg-stone-900 text-stone-100 text-[10px] px-2 py-0.5 rounded shadow-md font-medium">
                      {bucket.count}/{bucket.target} ({bucket.progressPercent}%)
                    </div>
                    <span className="text-[10px] font-bold text-stone-600 mb-1">
                      {bucket.count}
                      {bucket.target > 0 && timeframe !== "1m" ? (
                        <span className="text-[9px] font-normal text-stone-400">
                          /{bucket.target}
                        </span>
                      ) : null}
                    </span>
                    <div className="w-full max-w-[44px] bg-oatmeal-200 rounded-t-md overflow-hidden flex flex-col justify-end h-full">
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          bucket.metTarget
                            ? "bg-botanical-700"
                            : "bg-terracotta-500"
                        }`}
                        style={{ height: `${barHeightPercent}%` }}
                      />
                    </div>
                    <span className="mt-1.5 text-[10px] font-semibold text-botanical-900 truncate max-w-full">
                      {bucket.label}
                    </span>
                    <span className="text-[9px] text-stone-400 truncate max-w-full">
                      {bucket.subLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* 3. Outcome Breakdown + Follow-Up Discipline */}
          <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-serif text-base font-bold text-botanical-900">
                Complete Call &amp; Outcome Breakdown
              </h3>
              <p className="text-xs text-stone-500">
                Every status outcome recorded by {moderator.name} in the selected timeframe.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-center">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <PhoneCall className="h-4 w-4 text-amber-700 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-amber-900">
                  {outcome.called}
                </div>
                <div className="text-[10px] font-semibold text-amber-800">
                  Called (No Ans)
                </div>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                <Clock className="h-4 w-4 text-blue-700 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-blue-900">
                  {outcome.callLater}
                </div>
                <div className="text-[10px] font-semibold text-blue-800">
                  Call Later
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <Flame className="h-4 w-4 text-emerald-700 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-emerald-900">
                  {outcome.interested}
                </div>
                <div className="text-[10px] font-semibold text-emerald-800">
                  Interested
                </div>
              </div>
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
                <Trophy className="h-4 w-4 text-teal-700 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-teal-900">
                  {outcome.converted}
                </div>
                <div className="text-[10px] font-semibold text-teal-800">
                  Converted
                </div>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                <UserX className="h-4 w-4 text-rose-700 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-rose-900">
                  {outcome.notInterested}
                </div>
                <div className="text-[10px] font-semibold text-rose-800">
                  Rejected
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-100/80 p-3">
                <Ban className="h-4 w-4 text-stone-600 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-stone-800">
                  {outcome.invalid}
                </div>
                <div className="text-[10px] font-semibold text-stone-600">
                  Bad Lead
                </div>
              </div>
              <div className="rounded-xl border border-sage-300 bg-sage-50/70 p-3">
                <CalendarClock className="h-4 w-4 text-botanical-700 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-botanical-900">
                  {outcome.upcomingFollowUps}
                </div>
                <div className="text-[10px] font-semibold text-botanical-800">
                  Upcoming F/Up
                </div>
              </div>
              <div className="rounded-xl border border-terracotta-200 bg-terracotta-50/70 p-3">
                <Clock className="h-4 w-4 text-terracotta-700 mx-auto mb-1" />
                <div className="text-lg font-extrabold text-terracotta-900">
                  {outcome.overdueFollowUps}
                </div>
                <div className="text-[10px] font-semibold text-terracotta-800">
                  Overdue F/Up
                </div>
              </div>
            </div>
          </Card>

          {/* 4. Recent Touched Leads */}
          <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-serif text-base font-bold text-botanical-900">
                Recent Leads Handled ({recentLeads.length})
              </h3>
              <p className="text-xs text-stone-500">
                Click any lead to audit notes, status history, and follow-up details.
              </p>
            </div>

            {recentLeads.length === 0 ? (
              <div className="p-6 text-center text-xs text-stone-500">
                No lead activity recorded for {moderator.name} in this timeframe.
              </div>
            ) : (
              <div className="divide-y divide-stone-200/70 rounded-xl border border-stone-200/80 bg-paper">
                {recentLeads.map((lead, idx) => (
                  <div
                    key={lead.leadId || idx}
                    onClick={() => {
                      setSelectedLead(lead);
                      setIsSheetOpen(true);
                    }}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-sage-50/50 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-xs text-botanical-900 truncate">
                        {lead.name}
                      </p>
                      <p className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5">
                        {lead.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 text-stone-400" />
                            {lead.phone}
                          </span>
                        )}
                        {lead.email && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <Mail className="h-3 w-3 text-stone-400" />
                            {lead.email}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="sage" className="text-[10px] capitalize">
                        {(lead.status || "uncontacted").replace("_", " ")}
                      </Badge>
                      <span className="text-[11px] text-stone-400">
                        {lead.updatedAt ? formatDate(lead.updatedAt) : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      <LeadDetailSheet
        lead={selectedLead}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onLeadUpdated={() => refetch()}
      />

      {/* Performance Calculation & Breakdown Modal */}
      <DialogPrimitive.Root
        open={isRatingModalOpen}
        onOpenChange={(open) => setIsRatingModalOpen(open)}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[2px]" />
          <DialogPrimitive.Popup className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-xl max-h-[88vh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-stone-200 bg-[#FCFBF8] p-6 shadow-2xl outline-none space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3.5">
              <div>
                <DialogPrimitive.Title className="font-serif text-lg font-bold text-botanical-900 flex items-center gap-2">
                  <Award className="h-4.5 w-4.5 text-botanical-700" />
                  <span>Performance Calculation &amp; Breakdown</span>
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-xs text-stone-500 mt-0.5">
                  How {moderator.name}&apos;s rating is calculated for{" "}
                  <strong className="text-stone-700">
                    {TIMEFRAME_OPTIONS.find((t) => t.value === timeframe)?.label || timeframe}
                  </strong>
                  .
                </DialogPrimitive.Description>
              </div>
              <button
                type="button"
                onClick={() => setIsRatingModalOpen(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Section 1: Calculation Factors & Rules */}
            <div className="rounded-xl border border-stone-200/90 bg-paper p-4 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-botanical-900">
                1. Factors Used to Calculate Performance
              </h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                Performance is measured by{" "}
                <strong className="text-botanical-900">
                  Meaningful Lead Interactions ÷ Active Period Target
                </strong>
                . Only reached outcomes (<em>Call Later</em>, <em>Interested</em>,{" "}
                <em>Converted</em>, <em>Not Interested</em>) count as meaningful
                interactions. Unanswered <em>Called</em> attempts and{" "}
                <em>Bad Leads</em> are excluded from target fulfillment, and days
                before the moderator joined are excluded from the target.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px]">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2">
                  <div className="font-bold text-emerald-900">Good</div>
                  <div className="text-emerald-700">≥ 85% of target</div>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2">
                  <div className="font-bold text-amber-900">Average</div>
                  <div className="text-amber-700">50% – 84% of target</div>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-2">
                  <div className="font-bold text-rose-900">Below Average</div>
                  <div className="text-rose-700">&lt; 50% of target</div>
                </div>
              </div>
            </div>

            {/* Section 2: Facts & Numbers for This Moderator */}
            {(() => {
              const totalTarget = periodSummary.totalPeriodTarget || 0;
              const totalMeaningful = periodSummary.totalMeaningful || 0;
              const completion = periodSummary.targetCompletionRate || 0;
              const shortfall = Math.max(0, totalTarget - totalMeaningful);
              const neededForAverage = Math.max(
                0,
                Math.ceil(totalTarget * 0.5) - totalMeaningful,
              );
              const neededForGood = Math.max(
                0,
                Math.ceil(totalTarget * 0.85) - totalMeaningful,
              );

              return (
                <>
                  <div className="rounded-xl border border-stone-200/90 bg-paper p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-botanical-900">
                        2. Why {moderator.name} Got &ldquo;{ratingBadge.label}&rdquo;
                      </h4>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${ratingBadge.className}`}
                      >
                        {completion}%
                      </span>
                    </div>
                    <ul className="text-xs text-stone-700 space-y-1.5 list-disc pl-4 leading-relaxed">
                      <li>
                        <strong>Target Fulfillment:</strong> Completed{" "}
                        <strong>{totalMeaningful}</strong> out of{" "}
                        <strong>{totalTarget}</strong> active-period meaningful
                        interactions (<strong>{completion}%</strong>
                        {shortfall > 0
                          ? ` — ${shortfall} interactions below target`
                          : " — full target achieved"}
                        ).
                      </li>
                      <li>
                        <strong>Consistency:</strong> Met the quota on{" "}
                        <strong>
                          {periodSummary.daysTargetMet} of{" "}
                          {periodSummary.totalActiveBuckets}
                        </strong>{" "}
                        active {timeframe === "3m" ? "weeks" : timeframe === "6m" || timeframe === "1y" ? "months" : "days"}.
                      </li>
                      <li>
                        <strong>Dial Effort &amp; Reach Rate:</strong> Placed{" "}
                        <strong>{periodSummary.totalAttempts}</strong> dial
                        attempts with a{" "}
                        <strong>{periodSummary.reachRate}%</strong> meaningful
                        reach rate ({outcome.called} unanswered, {outcome.invalid}{" "}
                        bad leads).
                      </li>
                      <li>
                        <strong>Pipeline &amp; Follow-Up Health:</strong>{" "}
                        {outcome.interested} interested, {outcome.callLater}{" "}
                        follow-ups set, {outcome.converted} converted ($
                        {(outcome.wonDealValue || 0).toLocaleString()}), and{" "}
                        <strong
                          className={
                            outcome.overdueFollowUps > 0 ? "text-rose-700" : ""
                          }
                        >
                          {outcome.overdueFollowUps} unresolved overdue
                          follow-up{outcome.overdueFollowUps === 1 ? "" : "s"}
                        </strong>
                        .
                      </li>
                    </ul>
                  </div>

                  {/* Section 3: What Needs To Be Done */}
                  <div className="rounded-xl border border-botanical-200 bg-botanical-50/60 p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-botanical-900">
                      3. What Needs To Be Done
                    </h4>
                    <ul className="text-xs text-stone-700 space-y-1.5 list-disc pl-4 leading-relaxed">
                      {rating === "below_average" && neededForAverage > 0 && (
                        <li>
                          Log <strong>{neededForAverage}</strong> more meaningful
                          interaction{neededForAverage === 1 ? "" : "s"} in this
                          period to reach <strong>Average (50%+)</strong>, or{" "}
                          <strong>{neededForGood}</strong> more to reach{" "}
                          <strong>Good (85%+)</strong>.
                        </li>
                      )}
                      {rating === "average" && neededForGood > 0 && (
                        <li>
                          Log <strong>{neededForGood}</strong> more meaningful
                          interaction{neededForGood === 1 ? "" : "s"} in this
                          period to move up to <strong>Good (85%+)</strong>.
                        </li>
                      )}
                      {rating === "good" && (
                        <li>
                          Maintain at least <strong>85%+</strong> daily target
                          fulfillment and focus on converting the{" "}
                          <strong>{outcome.interested}</strong> interested
                          prospects.
                        </li>
                      )}
                      {!today.isTargetMet && (
                        <li>
                          Today&apos;s quota is at{" "}
                          <strong>
                            {today.meaningfulContacts} / {today.target}
                          </strong>{" "}
                          — complete{" "}
                          <strong>
                            {Math.max(0, today.target - today.meaningfulContacts)}
                          </strong>{" "}
                          more meaningful interaction
                          {today.target - today.meaningfulContacts === 1
                            ? ""
                            : "s"}{" "}
                          today.
                        </li>
                      )}
                      {outcome.overdueFollowUps > 0 && (
                        <li>
                          Resolve the{" "}
                          <strong>{outcome.overdueFollowUps} overdue</strong>{" "}
                          follow-up call
                          {outcome.overdueFollowUps === 1 ? "" : "s"} first —
                          callbacks have a much higher reach rate than cold dials.
                        </li>
                      )}
                      {periodSummary.totalAttempts > 0 &&
                        periodSummary.reachRate < 60 && (
                          <li>
                            Reach rate is currently{" "}
                            <strong>{periodSummary.reachRate}%</strong> (
                            {outcome.called} unanswered) — prioritize leads with
                            verified numbers and call during peak hours.
                          </li>
                        )}
                    </ul>
                  </div>
                </>
              );
            })()}

            <div className="flex justify-end pt-2 border-t border-stone-200/80">
              <Button
                type="button"
                size="sm"
                onClick={() => setIsRatingModalOpen(false)}
                className="bg-botanical-700 hover:bg-botanical-800 text-paper text-xs h-9 px-5 rounded-xl cursor-pointer"
              >
                Got it
              </Button>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
