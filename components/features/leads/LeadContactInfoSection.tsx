"use client";

import { Check, Copy, Mail, Phone } from "lucide-react";
import type { Lead } from "@/types";

interface LeadContactInfoSectionProps {
  lead: Lead;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

export function LeadContactInfoSection({
  lead,
  copiedField,
  onCopy,
}: LeadContactInfoSectionProps) {
  const extraPhones = lead.additionalPhones || [];
  const extraEmails = lead.additionalEmails || [];

  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-botanical-800 mb-3 flex items-center gap-2">
        <Phone className="h-3.5 w-3.5 text-botanical-600" />
        Contact Coordinates
      </h4>

      <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Primary Phone */}
          <div className="rounded-xl border border-stone-200 bg-paper p-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sage-100 text-botanical-800 shrink-0">
                <Phone className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-stone-500">
                  Phone Number
                </p>
                <p className="text-xs font-medium text-stone-800 truncate tabular-nums">
                  {lead.phone || "Not extracted"}
                </p>
              </div>
            </div>
            {lead.phone && (
              <button
                onClick={() => onCopy(lead.phone, "phone")}
                className="text-stone-400 hover:text-botanical-700 cursor-pointer p-1"
                title="Copy phone"
              >
                {copiedField === "phone" ? (
                  <Check className="h-3.5 w-3.5 text-sage-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>

          {/* Primary Email */}
          <div className="rounded-xl border border-stone-200 bg-paper p-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sage-100 text-botanical-800 shrink-0">
                <Mail className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-stone-500">
                  Email Address
                </p>
                <p className="text-xs font-medium text-stone-800 truncate">
                  {lead.email || "Not extracted"}
                </p>
              </div>
            </div>
            {lead.email && (
              <button
                onClick={() => onCopy(lead.email, "email")}
                className="text-stone-400 hover:text-botanical-700 cursor-pointer p-1"
                title="Copy email"
              >
                {copiedField === "email" ? (
                  <Check className="h-3.5 w-3.5 text-sage-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        {(extraPhones.length > 0 || extraEmails.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {extraPhones.length > 0 && (
              <div className="rounded-xl border border-stone-200/80 bg-oatmeal-100/50 p-3 space-y-1.5">
                <p className="text-[10px] font-medium text-stone-500">
                  Additional Phones
                </p>
                {extraPhones.map((num, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs text-stone-700 tabular-nums"
                  >
                    <span className="truncate">{num}</span>
                    <button
                      onClick={() => onCopy(num, `extra-phone-${idx}`)}
                      className="text-stone-400 hover:text-botanical-700 cursor-pointer p-0.5"
                      title="Copy phone"
                    >
                      {copiedField === `extra-phone-${idx}` ? (
                        <Check className="h-3 w-3 text-sage-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {extraEmails.length > 0 && (
              <div className="rounded-xl border border-stone-200/80 bg-oatmeal-100/50 p-3 space-y-1.5">
                <p className="text-[10px] font-medium text-stone-500">
                  Additional Emails
                </p>
                {extraEmails.map((em, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs text-stone-700"
                  >
                    <span className="truncate">{em}</span>
                    <button
                      onClick={() => onCopy(em, `extra-email-${idx}`)}
                      className="text-stone-400 hover:text-botanical-700 cursor-pointer p-0.5"
                      title="Copy email"
                    >
                      {copiedField === `extra-email-${idx}` ? (
                        <Check className="h-3 w-3 text-sage-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
