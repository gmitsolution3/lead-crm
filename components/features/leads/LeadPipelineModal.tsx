"use client";

import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Lead, LeadNote, LeadStatus, LeadPriority } from "@/types";
import {
  isNoteRequiredForStatus,
  isStatusTransitionAllowed,
} from "@/lib/lead-pipeline";
import { useSession } from "@/lib/auth-client";
import { usePatch, usePost } from "@/hooks";
import { formatDate } from "@/lib/utils";
import api from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "cn";
import {
  Target,
  Pencil,
  Calendar as CalendarIcon,
  DollarSign,
  UserCheck,
  PhoneCall,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Clock,
  Layers,
  X,
  CircleDot,
  Flame,
  UserX,
  Trophy,
  Ban,
  ArrowUp,
  ArrowDown,
  Equal,
  MessageSquare,
  Send,
} from "lucide-react";

interface LeadPipelineModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onLeadUpdated?: (updatedLead: Lead) => void;
  defaultTab?: "pipeline" | "notes";
  resolveMode?: boolean;
}

const LEAD_STATUS_VALUES = [
  "uncontacted",
  "called",
  "call_later",
  "interested",
  "not_interested",
  "converted",
  "invalid",
] as const;

const LEAD_PRIORITY_VALUES = ["low", "medium", "high"] as const;

const createPipelineSchema = (
  currentStatus: LeadStatus,
  requireResolutionNote: boolean,
) =>
  z
    .object({
      status: z.enum(LEAD_STATUS_VALUES),
      priority: z.enum(LEAD_PRIORITY_VALUES),
      dealValueInput: z.string(),
      note: z.string().trim(),
    })
    .superRefine((val, ctx) => {
      if (!isStatusTransitionAllowed(currentStatus, val.status)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Cannot update status from "${currentStatus.replace("_", " ")}" to "${val.status.replace("_", " ")}".`,
          path: ["status"],
        });
      }
      const needsNote =
        requireResolutionNote ||
        (val.status !== currentStatus && isNoteRequiredForStatus(val.status));
      if (needsNote && !val.note) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: requireResolutionNote
            ? "Please enter a call/resolution note before resolving this follow-up."
            : `Please enter a note / reason before setting status to "${val.status.replace("_", " ")}".`,
          path: ["note"],
        });
      }
    });

type PipelineFormValues = {
  status: LeadStatus;
  priority: LeadPriority;
  dealValueInput: string;
  note: string;
};

const addNoteSchema = z.object({
  content: z.string().trim().min(1, "Note content cannot be empty"),
});

type AddNoteValues = z.infer<typeof addNoteSchema>;

export function LeadPipelineModal({
  lead,
  isOpen,
  onClose,
  onLeadUpdated,
  defaultTab = "pipeline",
  resolveMode = false,
}: LeadPipelineModalProps) {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"pipeline" | "notes">(defaultTab);

  const { mutateAsync: updateLeadMutation, isPending: isSaving } = usePatch(
    "/leads",
    {
      invalidateQueries: [["/leads"], ["/search-groups"]],
    }
  );

  const notesEndpoint = `/leads/${lead?.leadId || ""}/notes`;
  const { mutateAsync: addNoteMutation, isPending: isAddingNote } = usePost(
    notesEndpoint,
    {
      invalidateQueries: [["/leads"], ["/search-groups"]],
    }
  );

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>("10:00");
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [hasEditedDate, setHasEditedDate] = useState(false);
  const [isResolvingFollowUp, setIsResolvingFollowUp] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);

  const currentStatus = (lead?.status || "uncontacted") as LeadStatus;

  const pipelineForm = useForm<PipelineFormValues>({
    resolver: zodResolver(
      createPipelineSchema(currentStatus, resolveMode || isResolvingFollowUp),
    ),
    defaultValues: {
      status: currentStatus,
      priority: "medium",
      dealValueInput: "",
      note: "",
    },
  });

  const noteForm = useForm<AddNoteValues>({
    resolver: zodResolver(addNoteSchema),
    defaultValues: { content: "" },
  });

  // Sync state whenever lead changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  useEffect(() => {
    if (lead && isOpen) {
      pipelineForm.reset({
        status: lead.status || "uncontacted",
        priority: lead.priority || "medium",
        dealValueInput:
          lead.dealValue !== undefined && lead.dealValue !== null
            ? String(lead.dealValue)
            : "",
        note: "",
      });
      noteForm.reset({ content: "" });
      setNoteError(null);
      setHasEditedDate(false);
      setIsResolvingFollowUp(resolveMode);
      if (lead.followUpDate && !resolveMode) {
        const d = new Date(lead.followUpDate);
        setSelectedDate(d);
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        setSelectedTime(`${hh}:${mm}`);
      } else {
        setSelectedDate(undefined);
        setSelectedTime("10:00");
      }
      setIsCalendarOpen(false);
      setSubmitError(null);
    }
  }, [lead, isOpen, resolveMode, pipelineForm, noteForm]);

  const queryClient = useQueryClient();
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [isUpdatingNote, setIsUpdatingNote] = useState(false);

  if (!lead) return null;

  const status = pipelineForm.watch("status");
  const newNoteContent = noteForm.watch("content");

  const handleTimeChange = (newTime: string) => {
    setSelectedTime(newTime);
    if (selectedDate) {
      const [h, m] = newTime.split(":").map(Number);
      const updated = new Date(selectedDate);
      updated.setHours(isNaN(h) ? 10 : h, isNaN(m) ? 0 : m, 0, 0);
      setSelectedDate(updated);
    }
  };

  const handlePresetDate = (daysFromNow: number) => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + daysFromNow);
    const [h, m] = selectedTime.split(":").map(Number);
    targetDate.setHours(isNaN(h) ? 10 : h, isNaN(m) ? 0 : m, 0, 0);
    setHasEditedDate(true);
    setSelectedDate(targetDate);
    setIsCalendarOpen(false);
  };

  const handleSubmit = async (values: PipelineFormValues) => {
    setSubmitError(null);

    let parsedFollowUp: number | null = null;
    if (selectedDate && !isNaN(selectedDate.getTime())) {
      parsedFollowUp = selectedDate.getTime();
    }

    const numericDeal = parseFloat(values.dealValueInput);
    const finalDealValue = isNaN(numericDeal) ? 0 : numericDeal;

    const payload: any = {
      status: values.status,
      priority: values.priority,
      dealValue: finalDealValue,
      followUpDate: parsedFollowUp,
      groupId: lead.groupId,
      ...(values.note.trim() ? { note: values.note.trim() } : {}),
      updatedBy: session?.user
        ? {
            userId: session.user.id,
            name: session.user.name,
            email: session.user.email,
          }
        : undefined,
    };

    try {
      const res = await updateLeadMutation({
        id: lead.leadId,
        data: payload,
      });

      const updatedLead = res?.data || res || { ...lead, ...payload };
      onLeadUpdated?.(updatedLead);
      onClose();
    } catch (err: any) {
      console.error("Failed to update lead pipeline:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to update lead pipeline. Please try again.";
      setSubmitError(msg);
    }
  };

  const notes: LeadNote[] = lead.notes || [];

  const handleAddNote = async (values: AddNoteValues) => {
    setNoteError(null);

    try {
      const payload = {
        content: values.content.trim(),
        groupId: lead.groupId,
        createdBy: session?.user
          ? {
              userId: session.user.id,
              name: session.user.name,
              email: session.user.email,
            }
          : undefined,
      };

      const res = await addNoteMutation(payload);
      const updatedLead = res?.data || res;
      if (updatedLead && typeof updatedLead === "object" && updatedLead.notes) {
        onLeadUpdated?.(updatedLead);
      }
      noteForm.reset({ content: "" });
    } catch (err: any) {
      console.error("Failed to add activity note:", err);
      setNoteError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to post note. Please try again."
      );
    }
  };

  const handleSaveEditNote = async (noteId: string) => {
    if (!editingContent.trim() || !lead) return;
    setNoteError(null);
    setIsUpdatingNote(true);
    try {
      const res = await api.patch(`/leads/${lead.leadId}/notes/${noteId}`, {
        content: editingContent.trim(),
      });
      const updatedLead = res.data?.data || res.data;
      if (updatedLead && typeof updatedLead === "object" && updatedLead.notes) {
        onLeadUpdated?.(updatedLead);
      } else {
        const mapped = (lead.notes || []).map((n) =>
          n.noteId === noteId ? { ...n, content: editingContent.trim() } : n
        );
        onLeadUpdated?.({ ...lead, notes: mapped });
      }
      queryClient.invalidateQueries({ queryKey: ["/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/search-groups"] });
      setEditingNoteId(null);
      setEditingContent("");
    } catch (err: any) {
      setNoteError(
        err?.response?.data?.message || err?.message || "Failed to update note."
      );
    } finally {
      setIsUpdatingNote(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl overflow-y-auto bg-[#FCFBF8] border-l border-stone-200/90 p-6 sm:p-8 text-stone-800 shadow-2xl flex flex-col"
      >
        <SheetHeader className="pb-4 border-b border-stone-200 text-left shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-botanical-100 text-botanical-800">
              {activeTab === "pipeline" ? (
                <Target className="h-4 w-4 text-botanical-700" />
              ) : (
                <MessageSquare className="h-4 w-4 text-botanical-700" />
              )}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-botanical-700">
              {activeTab === "pipeline" ? "Pipeline Management" : "Activity & Notes Log"}
            </span>
          </div>
          <SheetTitle className="text-2xl font-bold text-botanical-900 tracking-tight">
            {activeTab === "pipeline"
              ? "Update Lead Status & Pipeline"
              : "Outreach Notes Timeline"}
          </SheetTitle>
          <SheetDescription className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
            <Layers className="h-3.5 w-3.5 text-stone-400" />
            <span className="font-semibold text-stone-700">{lead.name}</span>
            <span>•</span>
            <span className="italic truncate">&ldquo;{lead.searchQuery}&rdquo;</span>
          </SheetDescription>
        </SheetHeader>

        {/* Independent Mode Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-oatmeal-200/70 p-1 border border-stone-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("pipeline")}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs font-semibold transition-all cursor-pointer",
              activeTab === "pipeline"
                ? "bg-paper text-botanical-900 shadow-xs border border-stone-200/80"
                : "text-stone-600 hover:text-botanical-900"
            )}
          >
            <Target className="h-3.5 w-3.5" />
            <span>Pipeline &amp; Status</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("notes")}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs font-semibold transition-all cursor-pointer",
              activeTab === "notes"
                ? "bg-paper text-botanical-900 shadow-xs border border-stone-200/80"
                : "text-stone-600 hover:text-botanical-900"
            )}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Activity &amp; Notes ({notes.length})</span>
          </button>
        </div>

        {activeTab === "pipeline" && submitError && (
          <div className="mt-4 p-3 rounded-xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-terracotta-600 mt-0.5" />
            <span className="leading-tight">{submitError}</span>
          </div>
        )}

        {activeTab === "notes" && noteError && (
          <div className="mt-4 p-3 rounded-xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-terracotta-600 mt-0.5" />
            <span className="leading-tight">{noteError}</span>
          </div>
        )}

        {activeTab === "pipeline" ? (
        <Form {...pipelineForm}>
        <form onSubmit={pipelineForm.handleSubmit(handleSubmit)} className="mt-6 space-y-6">
          {/* SECTION 1: STAGE & PRIORITY */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Outreach Status */}
              <FormField
                control={pipelineForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-stone-700">
                      Outreach Status <span className="text-terracotta-600">*</span>
                    </FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        if (val) {
                          const next = val as LeadStatus;
                          field.onChange(next);
                          if (next !== "call_later" && !hasEditedDate) {
                            setSelectedDate(undefined);
                          }
                        }
                      }}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full h-10 text-xs bg-paper border-stone-300">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem
                          value="uncontacted"
                          disabled={!isStatusTransitionAllowed(lead.status, "uncontacted")}
                        >
                          <div className="flex items-center gap-2">
                            <CircleDot className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                            <span>Uncontacted (New)</span>
                          </div>
                        </SelectItem>
                        <SelectItem
                          value="called"
                          disabled={!isStatusTransitionAllowed(lead.status, "called")}
                        >
                          <div className="flex items-center gap-2">
                            <PhoneCall className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                            <span>Called (Attempted)</span>
                          </div>
                        </SelectItem>
                        <SelectItem
                          value="call_later"
                          disabled={!isStatusTransitionAllowed(lead.status, "call_later")}
                        >
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                            <span>Call Later (Follow-Up)</span>
                          </div>
                        </SelectItem>
                        <SelectItem
                          value="interested"
                          disabled={!isStatusTransitionAllowed(lead.status, "interested")}
                        >
                          <div className="flex items-center gap-2">
                            <Flame className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                            <span>Interested (Hot)</span>
                          </div>
                        </SelectItem>
                        <SelectItem
                          value="not_interested"
                          disabled={!isStatusTransitionAllowed(lead.status, "not_interested")}
                        >
                          <div className="flex items-center gap-2">
                            <UserX className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                            <span>Not Interested</span>
                          </div>
                        </SelectItem>
                        <SelectItem
                          value="converted"
                          disabled={!isStatusTransitionAllowed(lead.status, "converted")}
                        >
                          <div className="flex items-center gap-2">
                            <Trophy className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                            <span>Converted (Deal Won)</span>
                          </div>
                        </SelectItem>
                        <SelectItem
                          value="invalid"
                          disabled={!isStatusTransitionAllowed(lead.status, "invalid")}
                        >
                          <div className="flex items-center gap-2">
                            <Ban className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                            <span>Invalid / Dead</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {/* Conditional Mandatory Activity / Reason Note */}
              {(resolveMode ||
                isResolvingFollowUp ||
                (status !== (lead.status || "uncontacted") &&
                  isNoteRequiredForStatus(status))) && (
                  <FormField
                    control={pipelineForm.control}
                    name="note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold text-stone-700">
                          {resolveMode || isResolvingFollowUp
                            ? "Follow-Up Resolution Note"
                            : "Activity / Reason Note"}{" "}
                          <span className="text-rose-600">*</span>
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              if (submitError) setSubmitError(null);
                            }}
                            placeholder={
                              resolveMode || isResolvingFollowUp
                                ? "Summarize the follow-up call outcome..."
                                : `Write why status is being set to "${status.replace("_", " ")}"...`
                            }
                            rows={3}
                            autoFocus={resolveMode || isResolvingFollowUp}
                            className="bg-paper border-stone-300 text-xs resize-none"
                          />
                        </FormControl>
                        <FormMessage className="text-[11px]" />
                      </FormItem>
                    )}
                  />
                )}

              {/* Priority */}
              <FormField
                control={pipelineForm.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-stone-700">
                      Priority Urgency
                    </FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        if (val) field.onChange(val as LeadPriority);
                      }}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full h-10 text-xs bg-paper border-stone-300">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="high">
                          <div className="flex items-center gap-2 text-rose-700">
                            <ArrowUp className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                            <span>High Priority</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="medium">
                          <div className="flex items-center gap-2 text-amber-800">
                            <Equal className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                            <span>Medium Priority</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="low">
                          <div className="flex items-center gap-2 text-stone-700">
                            <ArrowDown className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                            <span>Low Priority</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>

            {/* SECTION 2: FOLLOW-UP & DEAL VALUE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Follow-up Date */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                    <CalendarIcon className="h-3.5 w-3.5 text-botanical-700" /> Follow-Up Date
                  </Label>
                  {selectedDate ? (
                    <button
                      type="button"
                      onClick={() => {
                        setHasEditedDate(true);
                        setSelectedDate(undefined);
                        setIsResolvingFollowUp(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800 cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                      <span>Resolve Follow-Up</span>
                    </button>
                  ) : isResolvingFollowUp && lead.followUpDate ? (
                    <span className="text-[10px] font-semibold text-emerald-700">
                      ✓ Will be cleared on save
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger
                      render={
                        <button
                          type="button"
                          className={cn(
                            "w-full h-10 px-3 rounded-xl border border-stone-300 bg-paper text-xs text-stone-800 flex items-center justify-between transition-colors shadow-2xs hover:border-botanical-500/80 focus:outline-none focus:ring-1 focus:ring-botanical-500 cursor-pointer text-left",
                            !selectedDate && "text-stone-400"
                          )}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <CalendarIcon className="h-3.5 w-3.5 text-botanical-600 shrink-0" />
                            <span className="truncate font-medium">
                              {selectedDate
                                ? format(selectedDate, "MMM d, yyyy 'at' h:mm a")
                                : "Select follow-up date & time..."}
                            </span>
                          </div>
                        </button>
                      }
                    />
                    <PopoverContent
                      align="start"
                      sideOffset={4}
                      className="p-3 w-auto bg-[#FCFBF8] border border-stone-200/90 rounded-2xl shadow-xl max-w-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-stone-100 pb-2 px-1">
                          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                            Date & Time
                          </span>
                          {selectedDate && (
                            <span className="text-xs font-bold text-botanical-900">
                              {format(selectedDate, "MMM d, h:mm a")}
                            </span>
                          )}
                        </div>

                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(date) => {
                            setHasEditedDate(true);
                            if (date) {
                              const [h, m] = selectedTime.split(":").map(Number);
                              const combined = new Date(date);
                              combined.setHours(isNaN(h) ? 10 : h, isNaN(m) ? 0 : m, 0, 0);
                              setSelectedDate(combined);
                            } else {
                              setSelectedDate(undefined);
                            }
                          }}
                          disabled={(date) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date < today;
                          }}
                          autoFocus
                        />

                        {/* Time of Follow-Up Section */}
                        <div className="pt-2.5 border-t border-stone-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs text-stone-700 font-semibold">
                              <Clock className="h-3.5 w-3.5 text-botanical-700" />
                              <span>Outreach Time</span>
                            </div>
                            <input
                              type="time"
                              value={selectedTime}
                              onChange={(e) => handleTimeChange(e.target.value)}
                              className="h-8 px-2.5 rounded-lg border border-stone-300 bg-paper text-xs font-semibold text-stone-800 focus:outline-none focus:ring-1 focus:ring-botanical-500"
                            />
                          </div>

                          {/* Quick Time Slots */}
                          <div className="flex items-center justify-between gap-1 pt-0.5">
                            {["09:30", "11:00", "14:30", "16:00"].map((slot) => {
                              const [h, m] = slot.split(":").map(Number);
                              const label = `${h > 12 ? h - 12 : h}:${m === 0 ? "00" : m} ${h >= 12 ? "PM" : "AM"}`;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => handleTimeChange(slot)}
                                  className={cn(
                                    "text-[10px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer font-medium",
                                    selectedTime === slot
                                      ? "bg-botanical-800 text-white border-botanical-900 font-bold shadow-2xs"
                                      : "bg-oatmeal-100 border-stone-200/80 text-stone-600 hover:bg-oatmeal-200"
                                  )}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setIsCalendarOpen(false)}
                            className="w-full mt-1 h-8 text-xs bg-botanical-800 hover:bg-botanical-900 text-white font-semibold rounded-xl cursor-pointer"
                          >
                            Done
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>

                  {selectedDate && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => setSelectedDate(undefined)}
                      className="h-10 w-10 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl cursor-pointer shrink-0"
                      title="Clear date"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handlePresetDate(1)}
                    className="text-[10px] px-2.5 py-0.5 rounded-lg bg-oatmeal-100/90 hover:bg-oatmeal-200 text-stone-600 hover:text-botanical-900 font-semibold border border-stone-200/60 transition-colors cursor-pointer"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetDate(3)}
                    className="text-[10px] px-2.5 py-0.5 rounded-lg bg-oatmeal-100/90 hover:bg-oatmeal-200 text-stone-600 hover:text-botanical-900 font-semibold border border-stone-200/60 transition-colors cursor-pointer"
                  >
                    In 3 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetDate(7)}
                    className="text-[10px] px-2.5 py-0.5 rounded-lg bg-oatmeal-100/90 hover:bg-oatmeal-200 text-stone-600 hover:text-botanical-900 font-semibold border border-stone-200/60 transition-colors cursor-pointer"
                  >
                    Next Week
                  </button>
                </div>
              </div>

              {/* Deal Value */}
              <FormField
                control={pipelineForm.control}
                name="dealValueInput"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-stone-700 flex items-center gap-1">
                      <DollarSign className="h-3 w-3 text-stone-400" /> Estimated Deal Value ($)
                    </FormLabel>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-stone-400 font-bold">
                        $
                      </span>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          step="any"
                          min="0"
                          placeholder="0.00"
                          className="pl-7 h-10 text-xs bg-paper border-stone-300"
                        />
                      </FormControl>
                    </div>
                    <p className="text-[10px] text-stone-400">
                      Estimated budget or confirmed closed deal quote
                    </p>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>

            {/* SECTION 3: DEALT BY & CALL SUMMARY */}
            <div className="rounded-xl border border-stone-200/90 bg-oatmeal-100/50 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-botanical-700" />
                  <span className="font-semibold text-stone-700">Dealt By:</span>
                  <span className="font-bold text-botanical-900">
                    {lead.assignedTo?.name || (session?.user?.name ? `${session.user.name} (Will be assigned)` : "Unassigned")}
                  </span>
                </div>
                <span className="text-[11px] text-stone-400 italic">
                  Automatically assigned on save
                </span>
              </div>

              {/* Call count display */}
              <div className="pt-2 border-t border-stone-200/70 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-stone-600">
                  <PhoneCall className="h-3.5 w-3.5 text-botanical-600" />
                  <span>Call Attempts Made:</span>
                  <span className="font-bold text-botanical-900 bg-white border border-stone-200 px-2 py-0.5 rounded-md">
                    {lead.callCount || 0}
                  </span>
                </div>
                <span className="text-[11px] text-stone-400 italic">
                  Increments automatically per note
                </span>
              </div>
            </div>
          </div>

          {/* ACTIONS FOOTER */}
          <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              className="border-stone-300 text-stone-700 hover:text-stone-900 hover:bg-stone-100 text-xs h-10 px-4 rounded-xl cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-botanical-800 hover:bg-botanical-900 text-white text-xs h-10 px-5 rounded-xl shadow-md gap-2 font-semibold cursor-pointer transition-all"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-sage-200" />
                  <span>Saving Updates...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 text-sage-200" />
                  <span>Save Pipeline Changes</span>
                </>
              )}
            </Button>
          </div>
        </form>
        </Form>
        ) : (
          <div className="flex-1 flex flex-col mt-4">
            {/* Automatic Call Activity Bar */}
            <div className="p-3 rounded-xl border border-stone-200 bg-paper flex items-center justify-between shadow-2xs shrink-0 text-xs">
              <div className="flex items-center gap-2 text-stone-600">
                <PhoneCall className="h-4 w-4 text-botanical-600" />
                <span>Calls Placed:</span>
                <span className="font-bold text-botanical-900 bg-oatmeal-100 px-2 py-0.5 rounded border border-stone-200">
                  {lead.callCount || 0}
                </span>
                {lead.lastContactedAt && (
                  <span className="text-[11px] text-stone-400 ml-1 hidden sm:inline">
                    (Last: {formatDate(lead.lastContactedAt)})
                  </span>
                )}
              </div>
              <span className="text-[11px] text-stone-400 italic">
                Increments automatically when a note is posted
              </span>
            </div>

            {/* Add Note Input Area */}
            <Form {...noteForm}>
              <form onSubmit={noteForm.handleSubmit(handleAddNote)} className="mt-4 space-y-2 shrink-0">
                <FormField
                  control={noteForm.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-botanical-600" />
                        <span>Add New Activity / Conversation Note</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={3}
                          placeholder="Log call summary, client feedback, objections, or deal agreements..."
                          className="w-full bg-paper border-stone-300 text-xs"
                        />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <div className="flex justify-between items-center pt-1">
                  <span className="text-[11px] text-stone-400">
                    Posting as:{" "}
                    <strong className="text-stone-600">
                      {session?.user?.name || "Agent"}
                    </strong>
                  </span>
                  <Button
                    type="submit"
                    disabled={!newNoteContent.trim() || isAddingNote}
                    className="bg-botanical-800 hover:bg-botanical-900 text-white text-xs h-8.5 px-4 rounded-xl shadow-xs gap-1.5 font-semibold cursor-pointer"
                  >
                    {isAddingNote ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sage-200" />
                        <span>Posting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3 w-3" />
                        <span>Post Activity Note</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>

            {/* Notes Activity Timeline */}
            <div className="mt-6 flex-1 flex flex-col space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-botanical-900">
                  Chronological Timeline ({notes.length})
                </h4>
                <span className="text-[11px] text-stone-400">Newest first</span>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                {notes.length === 0 ? (
                  <div className="text-center py-10 bg-oatmeal-100/40 rounded-xl border border-dashed border-stone-200 text-xs text-stone-400">
                    <MessageSquare className="h-6 w-6 mx-auto mb-2 text-stone-300" />
                    <p>No activity notes logged yet for this lead.</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      Use the box above to log your first outreach touchpoint!
                    </p>
                  </div>
                ) : (
                  [...notes].reverse().map((item) => (
                    <div
                      key={item.noteId}
                      className="rounded-xl border border-stone-200/90 bg-paper p-3.5 text-xs space-y-1.5 shadow-2xs group hover:border-sage-300 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[11px] text-stone-400">
                        <div className="flex items-center gap-1.5">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-botanical-100 text-botanical-800 font-bold text-[10px]">
                            {item.createdBy?.name
                              ? item.createdBy.name.charAt(0).toUpperCase()
                              : "A"}
                          </span>
                          <span className="font-semibold text-botanical-900">
                            {item.createdBy?.name || "Team Member"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3 text-stone-400" />
                            {formatDate(item.createdAt)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(item.noteId);
                              setEditingContent(item.content);
                            }}
                            disabled={isUpdatingNote}
                            className="text-stone-400 hover:text-botanical-800 transition-colors cursor-pointer p-0.5"
                            title="Edit note"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {editingNoteId === item.noteId ? (
                        <div className="pl-6 space-y-2 pt-1">
                          <Textarea
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            rows={2}
                            className="text-xs bg-white"
                          />
                          <div className="flex justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingNoteId(null);
                                setEditingContent("");
                              }}
                              className="h-7 text-xs"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled={isUpdatingNote || !editingContent.trim()}
                              onClick={() => handleSaveEditNote(item.noteId)}
                              className="h-7 text-xs bg-botanical-800 text-white"
                            >
                              {isUpdatingNote ? "Saving..." : "Save"}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-stone-700 whitespace-pre-wrap leading-relaxed pl-6">
                          {item.content}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 mt-4 border-t border-stone-200 flex justify-end shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="border-stone-300 text-stone-700 hover:bg-stone-100 text-xs h-9 px-4 rounded-xl cursor-pointer"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
