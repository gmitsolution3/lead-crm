"use client";

import { LeadDetailSheet } from "@/components/features/leads/LeadDetailSheet";
import { LeadPipelineModal } from "@/components/features/leads/LeadPipelineModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFetch } from "@/hooks";
import { useSession } from "@/lib/auth-client";
import type { User } from "@/types";
import { Lead } from "@/types";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Globe,
  Mail,
  Phone,
  PhoneCall,
  PhoneForwarded,
  Sprout,
  Target,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

interface ModeratorDashboardProps {
  user?: User | null;
}

export default function ModeratorDashboard({
  user,
}: ModeratorDashboardProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const effectiveUser = user || session?.user;

  // Dedicated database-driven moderator dashboard endpoint
  const {
    data: dashboardResponse,
    isLoading,
    refetch: refetchDashboard,
  } = useFetch<any>("/dashboard/moderator", {
    userId: effectiveUser?.id,
  });

  const dashboardData = dashboardResponse?.data;

  // Extracted metrics directly from database-driven aggregation
  const stageStats = dashboardData?.stageStats || {
    uncontacted: 0,
    called: 0,
    call_later: 0,
    interested: 0,
    converted: 0,
    not_interested: 0,
    invalid: 0,
  };

  const totalLeads: number = dashboardData?.totalLeads ?? 0;

  const kpiStats = dashboardData?.kpiStats || {
    dailyTarget: 25,
    dailyCallTarget: 40,
    dailyQualifiedTarget: 5,
    dailyConversionTarget: 1,
    isCustomTarget: false,
    todayCount: 0,
    moderatorTodayCount: 0,
    attemptsToday: 0,
    qualifiedToday: 0,
    convertedToday: 0,
    reachRate: 0,
    yesterdayCount: 0,
    remainingToGo: 25,
    progressPercent: 0,
    isTargetMet: false,
    calledToday: 0,
    interestedToday: 0,
    interestedOnlyToday: 0,
    callLaterToday: 0,
    notInterestedToday: 0,
    invalidToday: 0,
  };

  const todayFollowUps: any[] = dashboardData?.todayFollowUps || [];
  const upcomingFollowUps: any[] = dashboardData?.upcomingFollowUps || [];
  const yesterdayFollowUps: any[] = dashboardData?.yesterdayFollowUps || [];
  const hotProspects: Lead[] = dashboardData?.hotProspects || [];

  // Lead detail sheet state
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(
    null,
  );

  // Pipeline modal state for quick call outcome logging
  const [pipelineLead, setPipelineLead] = useState<Lead | null>(null);
  const [isPipelineModalOpen, setIsPipelineModalOpen] =
    useState(false);
  const [resolveFollowUpMode, setResolveFollowUpMode] = useState(false);

  // Copied phone toast feedback
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  // Hot prospects slider pagination (4 cards per slide)
  const [prospectSlide, setProspectSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const PROSPECTS_PER_SLIDE = 4;
  const totalProspectSlides = Math.max(
    1,
    Math.ceil(hotProspects.length / PROSPECTS_PER_SLIDE),
  );
  const safeProspectSlide = Math.min(prospectSlide, totalProspectSlides - 1);
  const visibleProspects = hotProspects.slice(
    safeProspectSlide * PROSPECTS_PER_SLIDE,
    safeProspectSlide * PROSPECTS_PER_SLIDE + PROSPECTS_PER_SLIDE,
  );

  const handleCopyPhone = (e: React.MouseEvent, phone: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    setSyncFeedback(`Copied ${phone} to clipboard`);
    setTimeout(() => {
      setCopiedPhone(null);
      setSyncFeedback(null);
    }, 2500);
  };

  const handleOpenPipelineModal = (
    e: React.MouseEvent,
    lead: Lead,
    resolve: boolean = false,
  ) => {
    e.stopPropagation();
    setPipelineLead(lead);
    setResolveFollowUpMode(resolve);
    setIsPipelineModalOpen(true);
  };

  const handleSelectLead = (lead: Lead) => {
    setSelectedLead(lead);
    setIsSheetOpen(true);
  };

  const renderFollowUpItem = (
    item: any,
    idx: number,
    mode: "today" | "upcoming" | "yesterday",
  ) => {
    const lead = item.lead;
    const followDate = new Date(item.followUpTs);
    const timeFormatted = followDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const dateFormatted = followDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    const cardTone =
      mode === "yesterday" || (mode === "today" && item.isOverdue)
        ? "border-rose-200 bg-rose-50/40 hover:border-rose-400"
        : mode === "today" && item.isDueNow
          ? "border-amber-300 bg-amber-50/50 hover:border-amber-400 ring-1 ring-amber-300"
          : "border-stone-200/90 bg-paper hover:border-botanical-600";

    return (
      <div
        key={`${mode}-${lead.leadId || idx}`}
        onClick={() => handleSelectLead(lead)}
        className={`rounded-xl border p-4 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group ${cardTone}`}
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {mode === "yesterday" ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                <Clock className="h-3 w-3 text-rose-600" />
                {item.isYesterday
                  ? `Yesterday Overdue (${timeFormatted})`
                  : `Overdue ${dateFormatted} (${timeFormatted})`}
              </span>
            ) : mode === "upcoming" ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                <CalendarClock className="h-3 w-3 text-blue-600" />
                Tomorrow at {timeFormatted}
              </span>
            ) : item.isOverdue ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                <Clock className="h-3 w-3 text-rose-600" />
                Overdue ({timeFormatted})
              </span>
            ) : item.isDueNow ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                <Clock className="h-3 w-3 text-amber-700" />
                Due Now ({timeFormatted})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sage-100 text-botanical-900 border border-sage-300">
                <CalendarClock className="h-3 w-3 text-botanical-700" />
                Today at {timeFormatted}
              </span>
            )}

            <Badge variant="sage" className="text-[10px] px-2 py-0">
              {lead.source}
            </Badge>

            {lead.notes && lead.notes.length > 0 && (
              <span className="text-[10px] text-stone-500 font-medium">
                • {lead.notes.length} touchpoints logged
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <h4 className="font-semibold text-sm text-botanical-900 group-hover:text-botanical-700 truncate">
              {lead.name}
            </h4>
            {!lead.website && (
              <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-100 px-2 py-0.2 text-[9px] font-bold text-terracotta-800 border border-terracotta-200 shrink-0">
                <Target className="h-2.5 w-2.5" /> No Website
              </span>
            )}
          </div>

          {lead.address && (
            <p className="text-[11px] text-stone-400 truncate">
              {lead.address}
            </p>
          )}

          {item.lastCallNote && (
            <div className="rounded-lg bg-oatmeal-100/70 border border-stone-200/60 p-2 text-xs text-stone-600 flex items-start gap-1.5 mt-1">
              <span className="font-semibold text-botanical-900 shrink-0">
                Last note:
              </span>
              <span className="italic line-clamp-1 text-stone-700">
                &quot;{item.lastCallNote.content}&quot;
              </span>
            </div>
          )}
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
          {lead.phone ? (
            <div className="flex items-center gap-1.5">
              <a
                href={`tel:${lead.phone}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-botanical-700 bg-botanical-800 text-paper hover:bg-botanical-900 text-xs font-bold transition-all shadow-2xs"
              >
                <PhoneCall className="h-3.5 w-3.5 text-sage-200" />
                <span>{lead.phone}</span>
              </a>
              <button
                type="button"
                onClick={(e) => handleCopyPhone(e, lead.phone)}
                className="h-8 w-8 rounded-xl border border-stone-200 bg-paper hover:bg-stone-50 flex items-center justify-center text-stone-500 hover:text-stone-700 transition-colors cursor-pointer"
                title="Copy phone number"
              >
                {copiedPhone === lead.phone ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          ) : (
            <span className="text-xs italic text-stone-400">
              No direct phone
            </span>
          )}

          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              onClick={(e) => handleOpenPipelineModal(e, lead, true)}
              className="text-xs h-8 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold gap-1.5 cursor-pointer shadow-2xs rounded-xl"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Resolve</span>
            </Button>
            <Button
              size="sm"
              onClick={(e) => handleOpenPipelineModal(e, lead, false)}
              className="text-xs h-8 bg-paper hover:bg-stone-100 text-botanical-900 border border-stone-300 font-semibold gap-1.5 cursor-pointer shadow-2xs rounded-xl"
            >
              <PhoneForwarded className="h-3.5 w-3.5 text-terracotta-600" />
              <span>Log Call</span>
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16 font-sans">
      {/* Toast Notification */}
      <AnimatePresence>
        {syncFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 rounded-xl bg-botanical-800 text-paper px-4 py-3 shadow-lg flex items-center gap-2 text-xs border border-sage-500/30"
          >
            <Check className="h-4 w-4 text-sage-200" />
            <span>{syncFeedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-stone-200/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-sage-300 bg-sage-50/80 px-3 py-1 text-xs font-semibold text-botanical-800">
              <Sprout className="h-3.5 w-3.5 text-sage-600" />
              <span>Moderator Workspace</span>
            </div>
            <Badge
              variant="sage"
              className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-sage-200/90 text-botanical-900 border-sage-300"
            >
              Moderator
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-botanical-900 md:text-4xl">
            Moderator Operations Center
          </h1>
          <p className="mt-1 text-sm text-stone-600 max-w-2xl">
            Execute today&apos;s scheduled follow-ups, achieve daily
            call targets, and reach out to priority uncontacted
            prospects.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="default"
            size="default"
            onClick={() => router.push("/leads")}
            className="cursor-pointer gap-2 bg-botanical-800 hover:bg-botanical-900 text-paper rounded-xl shadow-xs"
          >
            <span>Review Lead Directory</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Moderator Operational Views */}
      <div className="space-y-6">
        {/* 1. Interactive Pipeline Stages Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => router.push("/leads")}
            className="flex flex-col text-left rounded-xl border border-stone-200/90 bg-[#FCFBF8] p-3 shadow-2xs hover:border-botanical-600 transition-all cursor-pointer group"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 group-hover:text-botanical-800">
              All Monitored
            </span>
            <span className="text-xl font-extrabold text-botanical-900 mt-0.5">
              {totalLeads}
            </span>
            <span className="text-[10px] text-stone-400">
              Total in queue
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/leads?status=uncontacted")}
            className="flex flex-col text-left rounded-xl border border-stone-200/90 bg-[#FCFBF8] p-3 shadow-2xs hover:border-botanical-600 transition-all cursor-pointer group"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta-600 group-hover:text-terracotta-700">
              Uncontacted
            </span>
            <span className="text-xl font-extrabold text-terracotta-700 mt-0.5">
              {stageStats.uncontacted}
            </span>
            <span className="text-[10px] text-stone-400">
              Ready to approach
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const el = document.getElementById(
                "follow-ups-section",
              );
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`flex flex-col text-left rounded-xl border p-3 shadow-2xs transition-all cursor-pointer group relative ${
              todayFollowUps.length > 0
                ? "border-amber-300 bg-amber-50/70 hover:border-amber-500"
                : "border-stone-200/90 bg-[#FCFBF8] hover:border-botanical-600"
            }`}
          >
            {todayFollowUps.length > 0 && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
            )}
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
              <CalendarClock className="h-3 w-3" />
              Due Today
            </span>
            <span className="text-xl font-extrabold text-amber-900 mt-0.5">
              {todayFollowUps.length}
            </span>
            <span className="text-[10px] text-amber-700 font-medium">
              Follow-up calls
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/leads?status=called")}
            className="flex flex-col text-left rounded-xl border border-stone-200/90 bg-[#FCFBF8] p-3 shadow-2xs hover:border-botanical-600 transition-all cursor-pointer group"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-botanical-700 group-hover:text-botanical-800">
              In Touch
            </span>
            <span className="text-xl font-extrabold text-botanical-900 mt-0.5">
              {stageStats.called}
            </span>
            <span className="text-[10px] text-stone-400">
              Called / In discussion
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/leads?status=interested")}
            className="flex flex-col text-left rounded-xl border border-stone-200/90 bg-[#FCFBF8] p-3 shadow-2xs hover:border-botanical-600 transition-all cursor-pointer group"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-sage-700 group-hover:text-sage-800">
              Interested
            </span>
            <span className="text-xl font-extrabold text-emerald-800 mt-0.5">
              {stageStats.interested}
            </span>
            <span className="text-[10px] text-stone-400">
              Hot prospects
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/leads?status=converted")}
            className="flex flex-col text-left rounded-xl border border-emerald-200/90 bg-emerald-50/50 p-3 shadow-2xs hover:border-emerald-500 transition-all cursor-pointer group"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
              <Award className="h-3 w-3 text-emerald-600" />
              Converted
            </span>
            <span className="text-xl font-extrabold text-emerald-900 mt-0.5">
              {stageStats.converted}
            </span>
            <span className="text-[10px] text-emerald-700 font-medium">
              Deals closed
            </span>
          </button>
        </div>

        {/* 2. Core Operational Command Center: Follow-ups Queue + Daily KPI Ring Hub */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Today's Scheduled Follow-Up Calls */}
          <div
            id="follow-ups-section"
            className="lg:col-span-2 space-y-4"
          >
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-900 border border-amber-200 shrink-0">
                    <CalendarClock className="h-4.5 w-4.5 text-amber-700" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-base font-bold text-botanical-900">
                        Today&apos;s Due Follow-Up Calls
                      </h3>
                      <Badge
                        variant={
                          todayFollowUps.length > 0
                            ? "default"
                            : "secondary"
                        }
                        className="text-[10px] font-bold"
                      >
                        {todayFollowUps.length} Scheduled
                      </Badge>
                    </div>
                    <p className="text-xs text-stone-500">
                      Appointments and reminders scheduled for today.
                      Complete calls at their assigned time.
                    </p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    router.push("/leads?status=call_later")
                  }
                  className="text-xs h-8 text-botanical-800 border-stone-200 rounded-xl cursor-pointer"
                >
                  <span>
                    View All Scheduled ({stageStats.call_later})
                  </span>
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </div>

              {todayFollowUps.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-800 border border-sage-200">
                    <CalendarCheck className="h-5 w-5 text-botanical-700" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-botanical-900">
                    No follow-ups remaining for today!
                  </h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    You have cleared all scheduled calls due today.
                    Move to the uncontacted queue below to continue
                    reaching prospects.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayFollowUps.map((item, idx) =>
                    renderFollowUpItem(item, idx, "today"),
                  )}
                </div>
              )}
            </Card>

            {/* 2b. Upcoming Follow-Ups (Tomorrow) */}
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700 border border-blue-200 shrink-0">
                    <CalendarClock className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-base font-bold text-botanical-900">
                        Upcoming Follow-Ups (Tomorrow)
                      </h3>
                      <Badge
                        variant={upcomingFollowUps.length > 0 ? "default" : "secondary"}
                        className="text-[10px] font-bold"
                      >
                        {upcomingFollowUps.length} Scheduled
                      </Badge>
                    </div>
                    <p className="text-xs text-stone-500">
                      Appointments and follow-up calls scheduled for tomorrow.
                    </p>
                  </div>
                </div>
              </div>

              {upcomingFollowUps.length === 0 ? (
                <div className="p-6 text-center space-y-1.5">
                  <h4 className="font-serif font-bold text-sm text-botanical-900">
                    No follow-ups scheduled for tomorrow
                  </h4>
                  <p className="text-xs text-stone-500">
                    Leads scheduled for tomorrow will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingFollowUps.map((item, idx) =>
                    renderFollowUpItem(item, idx, "upcoming"),
                  )}
                </div>
              )}
            </Card>

            {/* 2c. Yesterday's & Unresolved Overdue Follow-Ups */}
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700 border border-rose-200 shrink-0">
                    <Clock className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-base font-bold text-botanical-900">
                        Yesterday&apos;s &amp; Overdue Follow-Ups
                      </h3>
                      <Badge
                        variant={yesterdayFollowUps.length > 0 ? "terracotta" : "secondary"}
                        className="text-[10px] font-bold"
                      >
                        {yesterdayFollowUps.length} Unresolved
                      </Badge>
                    </div>
                    <p className="text-xs text-stone-500">
                      Yesterday&apos;s follow-ups and older overdue appointments not yet resolved.
                    </p>
                  </div>
                </div>
              </div>

              {yesterdayFollowUps.length === 0 ? (
                <div className="p-6 text-center space-y-1.5">
                  <h4 className="font-serif font-bold text-sm text-botanical-900">
                    Zero overdue follow-ups!
                  </h4>
                  <p className="text-xs text-stone-500">
                    All yesterday&apos;s and earlier follow-up calls have been resolved.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {yesterdayFollowUps.map((item, idx) =>
                    renderFollowUpItem(item, idx, "yesterday"),
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Right 1 Col: Moderator Daily Target KPI Ring Hub */}
          <div className="space-y-4">
            <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-botanical-700 text-paper shrink-0">
                    <Target className="h-4 w-4 text-sage-200" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm font-bold text-botanical-900">
                      Daily Approach Target
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      Your personal quota today
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    kpiStats.isTargetMet ? "default" : "terracotta"
                  }
                  className="text-[10px] uppercase font-bold tracking-wider"
                >
                  {kpiStats.isTargetMet
                    ? "Quota Met! 🎯"
                    : "In Progress"}
                </Badge>
              </div>

              {/* Circular SVG Gauge */}
              <div className="flex flex-col items-center justify-center py-2">
                <div className="relative flex items-center justify-center">
                  <svg className="w-36 h-36 transform -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r="58"
                      stroke="currentColor"
                      strokeWidth="10"
                      className="text-oatmeal-200"
                      fill="transparent"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="58"
                      stroke="currentColor"
                      strokeWidth="10"
                      strokeDasharray={2 * Math.PI * 58}
                      strokeDashoffset={
                        2 *
                        Math.PI *
                        58 *
                        (1 - kpiStats.progressPercent / 100)
                      }
                      strokeLinecap="round"
                      className={`transition-all duration-700 ease-out ${
                        kpiStats.isTargetMet
                          ? "text-botanical-700"
                          : "text-terracotta-500"
                      }`}
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center text-center">
                    <span className="font-serif text-3xl font-extrabold text-botanical-900">
                      {kpiStats.moderatorTodayCount}
                    </span>
                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                      of {kpiStats.dailyTarget} goal
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-center space-y-1">
                  {kpiStats.isTargetMet ? (
                    <p className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1">
                      <Award className="h-4 w-4 text-emerald-600" />
                      Target achieved! Keep up the momentum.
                    </p>
                  ) : (
                    <p className="text-xs font-semibold text-terracotta-700">
                      {kpiStats.remainingToGo} more approach
                      {kpiStats.remainingToGo === 1 ? "" : "es"}{" "}
                      needed today
                    </p>
                  )}
                  <p className="text-[11px] text-stone-400">
                    {Math.round(kpiStats.progressPercent)}% daily
                    target completion
                  </p>
                </div>
              </div>

              {/* Dynamic Hourly Pacing Advisor */}
              <div className="rounded-xl border border-stone-200/80 bg-paper p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-botanical-900">
                  <span className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-600" />
                    Pacing Advisor
                  </span>
                  {kpiStats.remainingToGo > 0 ? (
                    <span className="text-[11px] text-amber-700 font-bold">
                      ~
                      {Math.max(
                        1,
                        Math.round(
                          kpiStats.remainingToGo /
                            Math.max(
                              1,
                              Math.min(8, 18 - new Date().getHours()),
                            ),
                        ),
                      )}{" "}
                      calls/hr needed
                    </span>
                  ) : (
                    <span className="text-[11px] text-emerald-700 font-bold">
                      Goal complete
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Only reached outcomes (Call Later, Interested, Converted, Not
                  Interested) count as Meaningful Contacts. Unanswered calls
                  count toward Dial Attempts.
                </p>
              </div>

              {/* Today's Contacted vs Meaningful Summary */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 text-center">
                <div className="rounded-lg bg-stone-100/80 p-2 border border-stone-200/70">
                  <span className="text-sm font-extrabold text-botanical-900">
                    {kpiStats.attemptsToday ?? 0}
                  </span>
                  <p className="text-[10px] font-medium text-stone-500 mt-0.5">
                    Total Contacted ({kpiStats.reachRate ?? 0}% reach)
                  </p>
                </div>
                <div className="rounded-lg bg-botanical-50/80 p-2 border border-botanical-200/70">
                  <span className="text-sm font-extrabold text-botanical-900">
                    {kpiStats.moderatorTodayCount} / {kpiStats.dailyTarget}
                  </span>
                  <p className="text-[10px] font-medium text-botanical-800 mt-0.5">
                    Meaningful Interactions
                  </p>
                </div>
              </div>

              {/* Complete Outcome Breakdown */}
              <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-stone-100 text-center">
                <div className="rounded-lg bg-oatmeal-100/70 p-2 border border-stone-200/60">
                  <span className="text-xs font-bold text-stone-800">
                    {kpiStats.calledToday}
                  </span>
                  <p className="text-[10px] text-stone-500 mt-0.5">
                    Called (No Ans)
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50/70 p-2 border border-amber-200/60">
                  <span className="text-xs font-bold text-amber-900">
                    {kpiStats.callLaterToday}
                  </span>
                  <p className="text-[10px] text-amber-700 mt-0.5">
                    Call Later
                  </p>
                </div>
                <div className="rounded-lg bg-emerald-50/70 p-2 border border-emerald-200/60">
                  <span className="text-xs font-bold text-emerald-900">
                    {kpiStats.interestedOnlyToday ?? kpiStats.interestedToday}
                  </span>
                  <p className="text-[10px] text-emerald-700 mt-0.5">
                    Interested
                  </p>
                </div>
                <div className="rounded-lg bg-botanical-50/80 p-2 border border-botanical-200/60">
                  <span className="text-xs font-bold text-botanical-900">
                    {kpiStats.convertedToday ?? 0}
                  </span>
                  <p className="text-[10px] text-botanical-800 mt-0.5">
                    Converted
                  </p>
                </div>
                <div className="rounded-lg bg-rose-50/70 p-2 border border-rose-200/60">
                  <span className="text-xs font-bold text-rose-800">
                    {kpiStats.notInterestedToday ?? 0}
                  </span>
                  <p className="text-[10px] text-rose-700 mt-0.5">
                    Rejected
                  </p>
                </div>
                <div className="rounded-lg bg-stone-100/70 p-2 border border-stone-200/60">
                  <span className="text-xs font-bold text-stone-700">
                    {kpiStats.invalidToday ?? 0}
                  </span>
                  <p className="text-[10px] text-stone-500 mt-0.5">
                    Bad Lead
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* 3. Next Priority Prospects to Approach (Cold Outreach Queue) */}
        <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta-100 text-terracotta-900 border border-terracotta-200 shrink-0">
                <Flame className="h-4.5 w-4.5 text-terracotta-600" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-botanical-900">
                  Next Priority Prospects to Approach
                </h3>
                <p className="text-xs text-stone-500">
                  High-potential uncontacted businesses ready for
                  immediate outreach. Call &amp; log directly to
                  increment today&apos;s KPI.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hotProspects.length > PROSPECTS_PER_SLIDE && (
                <div className="flex items-center gap-1.5 mr-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSlideDirection(-1);
                      setProspectSlide((prev) =>
                        prev > 0 ? prev - 1 : totalProspectSlides - 1,
                      );
                    }}
                    className="h-8 w-8 rounded-xl border border-stone-200 bg-paper hover:bg-stone-100 flex items-center justify-center text-botanical-800 cursor-pointer transition-colors"
                    title="Previous prospects"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-[11px] font-semibold text-stone-500 min-w-[36px] text-center">
                    {safeProspectSlide + 1} / {totalProspectSlides}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSlideDirection(1);
                      setProspectSlide((prev) =>
                        prev < totalProspectSlides - 1 ? prev + 1 : 0,
                      );
                    }}
                    className="h-8 w-8 rounded-xl border border-stone-200 bg-paper hover:bg-stone-100 flex items-center justify-center text-botanical-800 cursor-pointer transition-colors"
                    title="Next prospects"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/leads?status=uncontacted")}
                className="text-xs h-8 text-botanical-800 border-stone-200 rounded-xl cursor-pointer"
              >
                <span>
                  View Full Uncontacted Pool ({stageStats.uncontacted})
                </span>
                <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          </div>

          {hotProspects.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500">
              No uncontacted leads with active phone numbers currently
              in queue. Extract new leads using the Chrome extension!
            </div>
          ) : (
            <div className="overflow-hidden">
              <AnimatePresence mode="wait" custom={slideDirection}>
                <motion.div
                  key={safeProspectSlide}
                  custom={slideDirection}
                  initial={{ opacity: 0, x: slideDirection * 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDirection * -36 }}
                  transition={{ duration: 0.22, ease: "easeInOut" }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
                >
                  {visibleProspects.map((lead, idx) => (
                <div
                  key={lead.leadId || idx}
                  onClick={() => handleSelectLead(lead)}
                  className="rounded-xl border border-stone-200/90 bg-paper p-3.5 shadow-2xs hover:border-botanical-600 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <Badge
                        variant="sage"
                        className="text-[9px] px-1.5 py-0 font-medium"
                      >
                        {lead.source}
                      </Badge>
                      {!lead.website && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-100 px-2 py-0.2 text-[9px] font-bold text-terracotta-800 border border-terracotta-200">
                          <Target className="h-2.5 w-2.5" /> No
                          Website
                        </span>
                      )}
                    </div>

                    <h4 className="font-semibold text-xs text-botanical-900 group-hover:text-botanical-700 truncate">
                      {lead.name}
                    </h4>
                    <p className="text-[11px] text-stone-400 truncate mt-0.5">
                      {lead.address ||
                        lead.searchQuery ||
                        "Business lead"}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    {lead.phone ? (
                      <div className="flex items-center justify-between text-xs">
                        <a
                          href={`tel:${lead.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 font-bold text-botanical-900 hover:text-botanical-700 truncate"
                        >
                          <Phone className="h-3 w-3 text-sage-600 shrink-0" />
                          <span className="truncate">
                            {lead.phone}
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={(e) =>
                            handleCopyPhone(e, lead.phone)
                          }
                          className="p-1 rounded-md text-stone-400 hover:text-stone-600 cursor-pointer"
                          title="Copy number"
                        >
                          {copiedPhone === lead.phone ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    ) : null}

                    <Button
                      size="sm"
                      onClick={(e) =>
                        handleOpenPipelineModal(e, lead)
                      }
                      className="w-full text-[11px] h-7 bg-botanical-800 hover:bg-botanical-900 text-paper font-semibold gap-1.5 cursor-pointer shadow-2xs rounded-lg"
                    >
                      <PhoneCall className="h-3 w-3 text-sage-200" />
                      <span>Log Approach / Call</span>
                    </Button>
                  </div>
                </div>
              ))}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </Card>
      </div>

      {/* Lead Detail Sheet */}
      <LeadDetailSheet
        lead={selectedLead}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onLeadUpdated={(updated) => {
          if (
            pipelineLead &&
            (pipelineLead.leadId === updated.leadId ||
              pipelineLead.id === updated.id)
          ) {
            setPipelineLead(updated);
          }
          refetchDashboard();
        }}
      />

      {/* Lead Pipeline Modal for direct call logging from dashboard */}
      <LeadPipelineModal
        lead={pipelineLead}
        isOpen={isPipelineModalOpen}
        resolveMode={resolveFollowUpMode}
        onClose={() => {
          setIsPipelineModalOpen(false);
          setResolveFollowUpMode(false);
          setPipelineLead(null);
        }}
        onLeadUpdated={(updatedLead) => {
          if (
            selectedLead &&
            (selectedLead.leadId === updatedLead.leadId ||
              selectedLead.id === updatedLead.id)
          ) {
            setSelectedLead(updatedLead);
          }
          refetchDashboard();
          setSyncFeedback(
            `Successfully logged call & updated ${updatedLead.name}!`,
          );
          setTimeout(() => setSyncFeedback(null), 3000);
        }}
      />
    </div>
  );
}
