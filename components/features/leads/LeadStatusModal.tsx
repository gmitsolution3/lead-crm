"use client";

import React, { useEffect, useState } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CircleDot,
  Clock,
  Flame,
  Loader2,
  PhoneCall,
  Trophy,
  UserX,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePatch } from "@/hooks";
import { useSession } from "@/lib/auth-client";
import {
  isNoteRequiredForStatus,
  isStatusTransitionAllowed,
} from "@/lib/lead-pipeline";
import { Lead, LeadStatus } from "@/types";

const LEAD_STATUS_VALUES = [
  "uncontacted",
  "called",
  "call_later",
  "interested",
  "not_interested",
  "converted",
  "invalid",
] as const;

const createStatusSchema = (currentStatus: LeadStatus) =>
  z
    .object({
      status: z.enum(LEAD_STATUS_VALUES),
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
      if (
        val.status !== currentStatus &&
        isNoteRequiredForStatus(val.status) &&
        !val.note
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Please enter a note / reason before setting status to "${val.status.replace("_", " ")}".`,
          path: ["note"],
        });
      }
    });

type LeadStatusValues = {
  status: LeadStatus;
  note: string;
};

interface LeadStatusModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated?: (updatedLead: Lead) => void;
}

const STATUS_OPTIONS: Array<{
  value: LeadStatus;
  label: string;
  icon: React.ReactNode;
}> = [
  {
    value: "uncontacted",
    label: "Uncontacted (New)",
    icon: <CircleDot className="h-3.5 w-3.5 text-stone-500 shrink-0" />,
  },
  {
    value: "called",
    label: "Called (Attempted)",
    icon: <PhoneCall className="h-3.5 w-3.5 text-amber-600 shrink-0" />,
  },
  {
    value: "call_later",
    label: "Call Later (Follow-Up)",
    icon: <Clock className="h-3.5 w-3.5 text-blue-600 shrink-0" />,
  },
  {
    value: "interested",
    label: "Interested (Hot)",
    icon: <Flame className="h-3.5 w-3.5 text-rose-600 shrink-0" />,
  },
  {
    value: "not_interested",
    label: "Not Interested",
    icon: <UserX className="h-3.5 w-3.5 text-stone-500 shrink-0" />,
  },
  {
    value: "converted",
    label: "Converted (Deal Won)",
    icon: <Trophy className="h-3.5 w-3.5 text-teal-600 shrink-0" />,
  },
  {
    value: "invalid",
    label: "Invalid / Dead",
    icon: <Ban className="h-3.5 w-3.5 text-zinc-500 shrink-0" />,
  },
];

export function LeadStatusModal({
  lead,
  isOpen,
  onClose,
  onStatusUpdated,
}: LeadStatusModalProps) {
  const { data: session } = useSession();

  const { mutateAsync: updateLeadMutation, isPending: isSaving } = usePatch(
    "/leads",
    {
      invalidateQueries: [["/leads"], ["/search-groups"]],
    },
  );

  const [error, setError] = useState<string | null>(null);
  const currentStatus = (lead?.status || "uncontacted") as LeadStatus;

  const form = useForm<LeadStatusValues>({
    resolver: zodResolver(createStatusSchema(currentStatus)),
    defaultValues: {
      status: currentStatus,
      note: "",
    },
  });

  useEffect(() => {
    if (lead && isOpen) {
      form.reset({
        status: lead.status || "uncontacted",
        note: "",
      });
      setError(null);
    }
  }, [lead, isOpen, form]);

  if (!lead) return null;

  const status = form.watch("status");
  const statusChanged = status !== currentStatus;
  const requiresNote = statusChanged && isNoteRequiredForStatus(status);

  const onSubmit = async (values: LeadStatusValues) => {
    setError(null);

    const payload: Record<string, any> = {
      status: values.status,
      groupId: lead.groupId,
      ...(lead.followUpDate && values.status !== "call_later"
        ? { followUpDate: null }
        : {}),
      updatedBy: session?.user
        ? {
            userId: session.user.id,
            name: session.user.name,
            email: session.user.email,
          }
        : undefined,
    };

    if (values.note.trim()) {
      payload.note = values.note.trim();
    }

    try {
      const targetId = lead.leadId || lead.id;
      const res = await updateLeadMutation({
        id: targetId,
        data: payload,
      });

      const updatedLead = res?.data || res || { ...lead, ...payload };
      onStatusUpdated?.(updatedLead);
      onClose();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to update lead status. Please try again.";
      setError(msg);
    }
  };

  return (
    <DialogPrimitive.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSaving) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Popup className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-stone-200 bg-[#FCFBF8] p-6 shadow-2xl outline-none">
          <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3.5">
            <div className="min-w-0">
              <DialogPrimitive.Title className="font-serif text-lg font-bold text-botanical-900 truncate">
                Update Lead Status
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-xs text-stone-500 truncate mt-0.5">
                {lead.name}
              </DialogPrimitive.Description>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-stone-700">
                      Select Status
                    </FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        if (val) {
                          field.onChange(val as LeadStatus);
                          setError(null);
                        }
                      }}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full h-10 text-xs bg-paper border-stone-300">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STATUS_OPTIONS.map((opt) => (
                          <SelectItem
                            key={opt.value}
                            value={opt.value}
                            disabled={!isStatusTransitionAllowed(currentStatus, opt.value)}
                          >
                            <div className="flex items-center gap-2">
                              {opt.icon}
                              <span>{opt.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {requiresNote && (
                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-stone-700">
                        Activity / Reason Note <span className="text-rose-600">*</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            if (error) setError(null);
                          }}
                          placeholder={`Write why status is being set to "${status.replace("_", " ")}"...`}
                          rows={3}
                          autoFocus
                          className="bg-paper border-stone-300 text-xs resize-none"
                        />
                      </FormControl>
                      <p className="text-[11px] text-stone-400">
                        This note will be logged to the lead&apos;s activity history.
                      </p>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200/80">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  disabled={isSaving}
                  className="text-xs h-9 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSaving}
                  className="text-xs h-9 bg-botanical-700 hover:bg-botanical-800 text-paper gap-1.5 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Save Status</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
