"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Copy, ExternalLink, Loader2, Video } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";
import type { Lead } from "@/types";

const scheduleMeetingSchema = z
  .object({
    selectedEmail: z.string().min(1, "Please select a recipient email"),
    customEmail: z.string().trim(),
    title: z.string().trim().min(1, "Meeting title is required"),
    selectedDate: z.date({ message: "Please pick a meeting date" }),
    time: z.string().min(1, "Please select a meeting time"),
    duration: z.string().min(1),
    manualMeetLink: z
      .string()
      .trim()
      .refine((v) => !v || z.string().url().safeParse(v).success, {
        message: "Please enter a valid URL",
      }),
    notes: z.string().trim(),
  })
  .superRefine((val, ctx) => {
    if (val.selectedEmail === "__custom__") {
      if (!val.customEmail || !z.string().email().safeParse(val.customEmail).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please enter a valid recipient email",
          path: ["customEmail"],
        });
      }
    }
  });

type ScheduleMeetingValues = z.infer<typeof scheduleMeetingSchema>;

interface ScheduleMeetingModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onScheduled?: () => void;
}

export function ScheduleMeetingModal({
  lead,
  isOpen,
  onClose,
  onScheduled,
}: ScheduleMeetingModalProps) {
  const [googleConfigured, setGoogleConfigured] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<{
    meetLink: string;
    email: string;
    scheduledAt: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const emailOptions = useMemo(() => {
    if (!lead) return [];
    return Array.from(
      new Set(
        [lead.email, ...(lead.additionalEmails || [])]
          .map((e) => e?.trim())
          .filter(Boolean) as string[],
      ),
    );
  }, [lead]);

  const form = useForm<ScheduleMeetingValues>({
    resolver: zodResolver(scheduleMeetingSchema),
    defaultValues: {
      selectedEmail: "__custom__",
      customEmail: "",
      title: "",
      selectedDate: new Date(),
      time: "22:00",
      duration: "30",
      manualMeetLink: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!isOpen || !lead) return;
    form.reset({
      selectedEmail: emailOptions[0] || "__custom__",
      customEmail: "",
      title: `Meeting with ${lead.name}`,
      selectedDate: new Date(),
      time: "22:00",
      duration: "30",
      manualMeetLink: "",
      notes: "",
    });
    setErrorMsg(null);
    setSentResult(null);

    api
      .get("/meetings/config")
      .then((res) => setGoogleConfigured(Boolean(res.data?.data?.googleConfigured)))
      .catch(() => setGoogleConfigured(false));
  }, [isOpen, lead?.leadId, emailOptions, form, lead]);

  if (!lead) return null;

  const selectedEmail = form.watch("selectedEmail");

  const onSubmit = async (values: ScheduleMeetingValues) => {
    setErrorMsg(null);
    const targetEmail =
      values.selectedEmail === "__custom__"
        ? values.customEmail.trim()
        : values.selectedEmail;

    const [hh, mm] = values.time.split(":").map(Number);
    const scheduled = new Date(values.selectedDate);
    scheduled.setHours(isNaN(hh) ? 10 : hh, isNaN(mm) ? 0 : mm, 0, 0);

    setSubmitting(true);
    try {
      const res = await api.post("/meetings", {
        leadId: lead.leadId,
        email: targetEmail,
        scheduledAt: scheduled.toISOString(),
        durationMinutes: Number(values.duration) || 30,
        title: values.title.trim() || `Meeting with ${lead.name}`,
        notes: values.notes.trim(),
        manualMeetLink: values.manualMeetLink.trim() || undefined,
      });
      const created = res.data?.data;
      setSentResult({
        meetLink: created?.meetLink || values.manualMeetLink.trim(),
        email: targetEmail,
        scheduledAt: scheduled.toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }),
      });
      onScheduled?.();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to schedule and send meeting invite.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg overflow-y-auto bg-[#FCFBF8] border-l border-stone-200/90 p-6 sm:p-8 text-stone-800 shadow-2xl"
      >
        <SheetHeader className="pb-4 border-b border-stone-200 text-left">
          <SheetTitle className="flex items-center gap-2 text-botanical-900">
            <Video className="h-4 w-4 text-botanical-700" />
            <span>Schedule Google Meet</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-stone-500">
            Pick the agreed date, time, and email for{" "}
            <strong className="text-stone-700">{lead.name}</strong>.
          </SheetDescription>
        </SheetHeader>

        {sentResult ? (
          <div className="space-y-4 pt-6">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Meeting Invite Sent</span>
              </div>
              <p className="text-xs text-emerald-800">
                Sent to <strong>{sentResult.email}</strong> for{" "}
                <strong>{sentResult.scheduledAt}</strong>.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={sentResult.meetLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-botanical-800 underline truncate flex-1"
                >
                  {sentResult.meetLink}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(sentResult.meetLink);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="text-xs text-stone-600 hover:text-botanical-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={onClose}
                className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full h-10 px-6 text-sm"
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-5">
              {/* Email Selection */}
              <div className="space-y-2">
                {emailOptions.length > 0 && (
                  <FormField
                    control={form.control}
                    name="selectedEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium text-stone-700">
                          Send Invite To
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(val) => field.onChange(val || "__custom__")}
                        >
                          <FormControl>
                            <SelectTrigger className="h-9 text-xs bg-white border-stone-200 rounded-lg">
                              <SelectValue placeholder="Choose lead email" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {emailOptions.map((em) => (
                              <SelectItem key={em} value={em}>
                                {em}
                              </SelectItem>
                            ))}
                            <SelectItem value="__custom__">
                              Enter another email...
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-[11px]" />
                      </FormItem>
                    )}
                  />
                )}

                {(emailOptions.length === 0 || selectedEmail === "__custom__") && (
                  <FormField
                    control={form.control}
                    name="customEmail"
                    render={({ field }) => (
                      <FormItem>
                        {emailOptions.length === 0 && (
                          <FormLabel className="text-xs font-medium text-stone-700">
                            Send Invite To
                          </FormLabel>
                        )}
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="client@company.com"
                            className="h-9 text-xs bg-white"
                          />
                        </FormControl>
                        <FormMessage className="text-[11px]" />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              {/* Meeting Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-stone-700">
                      Meeting Title
                    </FormLabel>
                    <FormControl>
                      <Input {...field} className="h-9 text-xs bg-white" />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {/* Date Picker */}
              <FormField
                control={form.control}
                name="selectedDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-stone-700">
                      Agreed Date
                    </FormLabel>
                    <div className="rounded-xl border border-stone-200 bg-white p-2 inline-block">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => {
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          return date < today;
                        }}
                      />
                    </div>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {/* Time & Duration */}
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-stone-700">
                        Agreed Time
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="time"
                          className="h-9 text-xs bg-white"
                        />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-stone-700">
                        Duration
                      </FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(val) => field.onChange(val || "30")}
                      >
                        <FormControl>
                          <SelectTrigger className="h-9 text-xs bg-white border-stone-200 rounded-lg">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                          <SelectItem value="60">60 minutes</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Google Meet Link (auto-generated primary, optional custom fallback) */}
              <FormField
                control={form.control}
                name="manualMeetLink"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-xs font-medium text-stone-700">
                        Google Meet Link{" "}
                        <span className="font-normal text-stone-400">
                          (optional)
                        </span>
                      </FormLabel>
                      {googleConfigured === false && (
                        <a
                          href="https://meet.google.com/new"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-botanical-700 hover:underline"
                        >
                          <span>meet.google.com/new</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <FormControl>
                      <Input
                        {...field}
                        type="url"
                        placeholder={
                          googleConfigured
                            ? "Leave empty to auto-generate Google Meet link"
                            : "https://meet.google.com/xxx-xxxx-xxx"
                        }
                        className="h-9 text-xs bg-white"
                      />
                    </FormControl>
                    <p className="text-[11px] text-stone-500">
                      <span className="font-medium text-stone-600">NB:</span>{" "}
                      Sending a custom link will override the auto-generated
                      link.
                    </p>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {/* Optional Note */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-stone-700">
                      Message / Agenda (optional)
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={2}
                        placeholder="Quick intro call to discuss..."
                        className="text-xs bg-white"
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {errorMsg && <p className="text-xs text-rose-600">{errorMsg}</p>}

              <div className="flex justify-end gap-2.5 pt-4 border-t border-stone-200/70">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  className="rounded-full h-10 px-5 text-sm"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full h-10 px-6 text-sm gap-2"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Send Meeting Invite</span>
                </Button>
              </div>
            </form>
          </Form>
        )}
      </SheetContent>
    </Sheet>
  );
}
