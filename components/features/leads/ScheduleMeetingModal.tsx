"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Copy, ExternalLink, Loader2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  const [selectedEmail, setSelectedEmail] = useState("");
  const [customEmail, setCustomEmail] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState("22:00");
  const [duration, setDuration] = useState("30");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [manualMeetLink, setManualMeetLink] = useState("");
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

  useEffect(() => {
    if (!isOpen || !lead) return;
    setSelectedEmail(emailOptions[0] || "__custom__");
    setCustomEmail("");
    setSelectedDate(new Date());
    setTime("22:00");
    setDuration("30");
    setTitle(`Meeting with ${lead.name}`);
    setNotes("");
    setManualMeetLink("");
    setErrorMsg(null);
    setSentResult(null);

    api
      .get("/meetings/config")
      .then((res) => setGoogleConfigured(Boolean(res.data?.data?.googleConfigured)))
      .catch(() => setGoogleConfigured(false));
  }, [isOpen, lead?.leadId, emailOptions]);

  if (!lead) return null;

  const targetEmail =
    selectedEmail === "__custom__" ? customEmail.trim() : selectedEmail;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!targetEmail) {
      setErrorMsg("Please select or enter a recipient email.");
      return;
    }
    if (!selectedDate) {
      setErrorMsg("Please pick a meeting date.");
      return;
    }

    const [hh, mm] = time.split(":").map(Number);
    const scheduled = new Date(selectedDate);
    scheduled.setHours(isNaN(hh) ? 10 : hh, isNaN(mm) ? 0 : mm, 0, 0);

    setSubmitting(true);
    try {
      const res = await api.post("/meetings", {
        leadId: lead.leadId,
        email: targetEmail,
        scheduledAt: scheduled.toISOString(),
        durationMinutes: Number(duration) || 30,
        title: title.trim() || `Meeting with ${lead.name}`,
        notes: notes.trim(),
        manualMeetLink: manualMeetLink.trim() || undefined,
      });
      const created = res.data?.data;
      setSentResult({
        meetLink: created?.meetLink || manualMeetLink.trim(),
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
          <form onSubmit={handleSubmit} className="space-y-4 pt-5">
            {/* Email Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-stone-700">
                Send Invite To
              </label>
              {emailOptions.length > 0 ? (
                <Select
                  value={selectedEmail}
                  onValueChange={(val) => setSelectedEmail(val || "__custom__")}
                >
                  <SelectTrigger className="h-9 text-xs bg-white border-stone-200 rounded-lg">
                    <SelectValue placeholder="Choose lead email" />
                  </SelectTrigger>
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
              ) : null}

              {(emailOptions.length === 0 || selectedEmail === "__custom__") && (
                <Input
                  type="email"
                  required
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder="client@company.com"
                  className="h-9 text-xs bg-white"
                />
              )}
            </div>

            {/* Meeting Title */}
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Meeting Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="h-9 text-xs bg-white"
              />
            </div>

            {/* Date Picker */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-stone-700">
                Agreed Date
              </label>
              <div className="rounded-xl border border-stone-200 bg-white p-2 inline-block">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return date < today;
                  }}
                />
              </div>
            </div>

            {/* Time & Duration */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Agreed Time
                </label>
                <Input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="h-9 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Duration
                </label>
                <Select
                  value={duration}
                  onValueChange={(val) => setDuration(val || "30")}
                >
                  <SelectTrigger className="h-9 text-xs bg-white border-stone-200 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">60 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Google Meet Link (auto-generated primary, optional custom fallback) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-stone-700">
                  Google Meet Link{" "}
                  <span className="font-normal text-stone-400">(optional)</span>
                </label>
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
              <Input
                type="url"
                value={manualMeetLink}
                onChange={(e) => setManualMeetLink(e.target.value)}
                placeholder={
                  googleConfigured
                    ? "Leave empty to auto-generate Google Meet link"
                    : "https://meet.google.com/xxx-xxxx-xxx"
                }
                className="h-9 text-xs bg-white"
              />
              <p className="text-[11px] text-stone-500">
                <span className="font-medium text-stone-600">NB:</span> Sending a
                custom link will override the auto-generated link.
              </p>
            </div>

            {/* Optional Note */}
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Message / Agenda (optional)
              </label>
              <Textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Quick intro call to discuss..."
                className="text-xs bg-white"
              />
            </div>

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
        )}
      </SheetContent>
    </Sheet>
  );
}
