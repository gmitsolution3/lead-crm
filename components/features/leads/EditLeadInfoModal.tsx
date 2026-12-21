"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { usePatch } from "@/hooks";
import type { Lead } from "@/types";

interface EditLeadInfoModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onLeadUpdated?: (updatedLead: Lead) => void;
}

export function EditLeadInfoModal({
  lead,
  isOpen,
  onClose,
  onLeadUpdated,
}: EditLeadInfoModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [additionalPhones, setAdditionalPhones] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [additionalEmails, setAdditionalEmails] = useState<string[]>([]);
  const [website, setWebsite] = useState("");
  const [address, setAddress] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { mutateAsync: updateLead, isPending: isSaving } = usePatch("/leads", {
    invalidateQueries: [["/leads"], ["/search-groups"]],
  });

  useEffect(() => {
    if (lead && isOpen) {
      setName(lead.name || "");
      setPhone(lead.phone || "");
      setAdditionalPhones(lead.additionalPhones || []);
      setEmail(lead.email || "");
      setAdditionalEmails(lead.additionalEmails || []);
      setWebsite(lead.website || "");
      setAddress(lead.address || "");
      setErrorMsg(null);
    }
  }, [lead, isOpen]);

  if (!lead) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const payload = {
      name: name.trim() || lead.name,
      phone: phone.trim(),
      additionalPhones: additionalPhones.map((p) => p.trim()).filter(Boolean),
      email: email.trim(),
      additionalEmails: additionalEmails.map((em) => em.trim()).filter(Boolean),
      website: website.trim(),
      address: address.trim(),
    };
    try {
      const res = await updateLead({ id: lead.leadId, data: payload });
      const updated = res?.data || res || { ...lead, ...payload };
      onLeadUpdated?.(updated);
      onClose();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || err?.message || "Failed to update lead info."
      );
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
            <Pencil className="h-4 w-4 text-botanical-700" />
            <span>Update Lead Info</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-stone-500">
            Edit primary details or add additional phone numbers and emails for{" "}
            <strong className="text-stone-700">{lead.name}</strong>.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSave} className="space-y-4 pt-5">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Business Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-9 text-xs bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Website
              </label>
              <Input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
                className="h-9 text-xs bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Address
              </label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, city"
                className="h-9 text-xs bg-white"
              />
            </div>
          </div>

          {/* Primary + Additional Phones */}
          <div className="space-y-2 pt-3 border-t border-stone-200/70">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-stone-700">
                Phone Numbers (Primary &amp; Additional)
              </label>
              <button
                type="button"
                onClick={() => setAdditionalPhones((p) => [...p, ""])}
                className="inline-flex items-center gap-1 text-xs font-medium text-botanical-700 hover:text-botanical-900 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add number</span>
              </button>
            </div>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Primary phone"
              className="h-9 text-xs bg-white"
            />
            {additionalPhones.map((val, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <Input
                  value={val}
                  onChange={(e) =>
                    setAdditionalPhones((prev) =>
                      prev.map((item, i) => (i === idx ? e.target.value : item))
                    )
                  }
                  placeholder={`Additional phone #${idx + 1}`}
                  className="h-9 text-xs bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAdditionalPhones((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-stone-400 hover:text-rose-600 p-1.5 cursor-pointer"
                  title="Remove number"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Primary + Additional Emails */}
          <div className="space-y-2 pt-3 border-t border-stone-200/70">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-stone-700">
                Emails (Primary &amp; Additional)
              </label>
              <button
                type="button"
                onClick={() => setAdditionalEmails((em) => [...em, ""])}
                className="inline-flex items-center gap-1 text-xs font-medium text-botanical-700 hover:text-botanical-900 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add email</span>
              </button>
            </div>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Primary email"
              className="h-9 text-xs bg-white"
            />
            {additionalEmails.map((val, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <Input
                  type="email"
                  value={val}
                  onChange={(e) =>
                    setAdditionalEmails((prev) =>
                      prev.map((item, i) => (i === idx ? e.target.value : item))
                    )
                  }
                  placeholder={`Additional email #${idx + 1}`}
                  className="h-9 text-xs bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAdditionalEmails((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-stone-400 hover:text-rose-600 p-1.5 cursor-pointer"
                  title="Remove email"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {errorMsg && <p className="text-xs text-rose-600">{errorMsg}</p>}

          <div className="flex justify-end gap-2 pt-4 border-t border-stone-200/70">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full px-5"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
