"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Upload,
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
import api from "@/lib/axios";
import {
  guessLeadFieldMapping,
  ParsedLeadFile,
  parseLeadFile,
} from "@/lib/lead-file-parser";

const uploadLeadsSchema = z.object({
  groupName: z.string().trim().min(1, "Group name is required."),
  nameColumn: z.string().min(1, "Select the column/tag for Business Name."),
  phoneColumn: z.string(),
  emailColumn: z.string(),
  websiteColumn: z.string(),
  addressColumn: z.string(),
  whatsappColumn: z.string(),
});

type UploadLeadsValues = z.infer<typeof uploadLeadsSchema>;

interface UploadLeadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImported?: (targetGroupId?: string) => void;
}

const NONE_VALUE = "__none__";

export function UploadLeadsModal({
  isOpen,
  onClose,
  onImported,
}: UploadLeadsModalProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState("");
  const [parsed, setParsed] = useState<ParsedLeadFile | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const form = useForm<UploadLeadsValues>({
    resolver: zodResolver(uploadLeadsSchema),
    defaultValues: {
      groupName: "",
      nameColumn: "",
      phoneColumn: NONE_VALUE,
      emailColumn: NONE_VALUE,
      websiteColumn: NONE_VALUE,
      addressColumn: NONE_VALUE,
      whatsappColumn: NONE_VALUE,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setFileName("");
    setParsed(null);
    setParseError(null);
    setSubmitError(null);
    setImportProgress(null);
    form.reset({
      groupName: "",
      nameColumn: "",
      phoneColumn: NONE_VALUE,
      emailColumn: NONE_VALUE,
      websiteColumn: NONE_VALUE,
      addressColumn: NONE_VALUE,
      whatsappColumn: NONE_VALUE,
    });
  }, [isOpen, form]);

  const handleFilePicked = async (file?: File | null) => {
    if (!file) return;
    setParseError(null);
    setSubmitError(null);
    setFileName(file.name);

    try {
      const result = await parseLeadFile(file);
      const guessed = guessLeadFieldMapping(result.headers);
      const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

      setParsed(result);
      form.reset({
        groupName: form.getValues("groupName").trim() || baseName || "Uploaded Leads",
        nameColumn: guessed.name || "",
        phoneColumn: guessed.phone || NONE_VALUE,
        emailColumn: guessed.email || NONE_VALUE,
        websiteColumn: guessed.website || NONE_VALUE,
        addressColumn: guessed.address || NONE_VALUE,
        whatsappColumn: guessed.whatsapp || NONE_VALUE,
      });
    } catch (err: any) {
      setParsed(null);
      setParseError(err?.message || "Failed to read file.");
    }
  };

  const nameColumn = form.watch("nameColumn");
  const phoneColumn = form.watch("phoneColumn");
  const emailColumn = form.watch("emailColumn");
  const websiteColumn = form.watch("websiteColumn");
  const addressColumn = form.watch("addressColumn");
  const whatsappColumn = form.watch("whatsappColumn");

  const mappedLeads = useMemo(() => {
    if (!parsed || !nameColumn) return [];
    const sourceLabel = parsed.fileType === "xml" ? "XML Upload" : "CSV Upload";

    return parsed.rows
      .map((row) => {
        const name = (row[nameColumn] || "").trim();
        if (!name) return null;
        return {
          source: sourceLabel,
          name,
          phone: phoneColumn !== NONE_VALUE ? row[phoneColumn] || "" : "",
          email: emailColumn !== NONE_VALUE ? row[emailColumn] || "" : "",
          website: websiteColumn !== NONE_VALUE ? row[websiteColumn] || "" : "",
          address: addressColumn !== NONE_VALUE ? row[addressColumn] || "" : "",
          whatsapp: whatsappColumn !== NONE_VALUE ? row[whatsappColumn] || "" : "",
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [
    parsed,
    nameColumn,
    phoneColumn,
    emailColumn,
    websiteColumn,
    addressColumn,
    whatsappColumn,
  ]);

  const onSubmit = async (values: UploadLeadsValues) => {
    setSubmitError(null);
    if (!parsed) {
      setParseError("Please choose a .csv or .xml file first.");
      return;
    }
    if (mappedLeads.length === 0) {
      setSubmitError("No valid leads found with the selected Name column.");
      return;
    }

    setIsImporting(true);
    setImportProgress({ done: 0, total: mappedLeads.length });
    try {
      const CHUNK_SIZE = 200;
      let targetGroupId: string | undefined;

      for (let i = 0; i < mappedLeads.length; i += CHUNK_SIZE) {
        const chunk = mappedLeads.slice(i, i + CHUNK_SIZE);
        const res = await api.post(
          "/leads/import",
          {
            ...(targetGroupId
              ? { groupId: targetGroupId }
              : { groupName: values.groupName.trim() }),
            leads: chunk,
          },
          { timeout: 60_000 },
        );
        if (!targetGroupId) {
          targetGroupId = res.data?.data?.targetGroupId;
        }
        setImportProgress({
          done: Math.min(i + chunk.length, mappedLeads.length),
          total: mappedLeads.length,
        });
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/search-groups"] }),
        queryClient.invalidateQueries({ queryKey: ["/leads"] }),
      ]);
      onImported?.(targetGroupId);
      onClose();
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to import leads from file.",
      );
    } finally {
      setIsImporting(false);
      setImportProgress(null);
    }
  };

  const optionalFieldConfigs: Array<{
    name: "phoneColumn" | "emailColumn" | "websiteColumn" | "addressColumn" | "whatsappColumn";
    label: string;
  }> = [
    { name: "phoneColumn", label: "Phone" },
    { name: "emailColumn", label: "Email" },
    { name: "websiteColumn", label: "Website" },
    { name: "addressColumn", label: "Address" },
    { name: "whatsappColumn", label: "WhatsApp" },
  ];

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && !isImporting && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl overflow-y-auto bg-[#FCFBF8] border-l border-stone-200/90 p-6 sm:p-8 text-stone-800 shadow-2xl"
      >
        <SheetHeader className="pb-4 border-b border-stone-200 text-left">
          <SheetTitle className="flex items-center gap-2 text-botanical-900">
            <FileSpreadsheet className="h-4 w-4 text-botanical-700" />
            <span>Upload Leads (CSV / XML)</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-stone-500">
            Upload a `.csv` or `.xml` file to create a new lead group and organize
            all extracted records inside your CRM.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-5">
            {/* File Picker */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-stone-700">
                Select CSV or XML File
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xml,text/csv,application/xml,text/xml"
                className="hidden"
                onChange={(e) => handleFilePicked(e.target.files?.[0])}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFilePicked(e.dataTransfer.files?.[0]);
                }}
                className="rounded-xl border border-dashed border-stone-300 bg-white hover:border-botanical-600/70 hover:bg-oatmeal-100/40 transition-colors p-4 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-botanical-50 border border-botanical-200/70 flex items-center justify-center shrink-0">
                    <Upload className="h-4 w-4 text-botanical-700" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-800 truncate">
                      {fileName || "Click to choose or drag & drop a .csv / .xml file"}
                    </p>
                    <p className="text-[11px] text-stone-400">
                      {parsed
                        ? `${parsed.fileType.toUpperCase()} • ${parsed.rows.length} rows detected`
                        : "Supports standard CSV headers and repeating XML records"}
                    </p>
                  </div>
                </div>
                {fileName && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFileName("");
                      setParsed(null);
                      setParseError(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                    title="Clear file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {parseError && <p className="text-xs text-rose-600">{parseError}</p>}
            </div>

            {/* New Group Name */}
            <FormField
              control={form.control}
              name="groupName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-stone-700">
                    New Group Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. Doctors in Uttara (CSV)"
                      className="h-9 text-xs bg-white"
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            {/* Field Mapping + Preview */}
            {parsed && (
              <>
                <div className="space-y-3 pt-2 border-t border-stone-200/70">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-700">
                      Map File Fields
                    </span>
                    <span className="text-[11px] text-botanical-700 font-medium tabular-nums">
                      {mappedLeads.length} valid leads ready
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="nameColumn"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[11px] font-medium text-stone-600">
                            Business / Lead Name *
                          </FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={(val) => field.onChange(val || "")}
                          >
                            <FormControl>
                              <SelectTrigger className="h-8.5 text-xs bg-white border-stone-200">
                                <SelectValue placeholder="Select column" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {parsed.headers.map((h) => (
                                <SelectItem key={h} value={h}>
                                  {h}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-[11px]" />
                        </FormItem>
                      )}
                    />

                    {optionalFieldConfigs.map((cfg) => (
                      <FormField
                        key={cfg.name}
                        control={form.control}
                        name={cfg.name}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[11px] font-medium text-stone-600">
                              {cfg.label}
                            </FormLabel>
                            <Select
                              value={field.value}
                              onValueChange={(val) =>
                                field.onChange(val || NONE_VALUE)
                              }
                            >
                              <FormControl>
                                <SelectTrigger className="h-8.5 text-xs bg-white border-stone-200">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value={NONE_VALUE}>
                                  — Skip —
                                </SelectItem>
                                {parsed.headers.map((h) => (
                                  <SelectItem key={h} value={h}>
                                    {h}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </div>

                {/* Preview First 3 Leads */}
                {mappedLeads.length > 0 && (
                  <div className="rounded-xl border border-stone-200/90 bg-white p-3 space-y-2">
                    <p className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider">
                      Preview (First {Math.min(3, mappedLeads.length)} of{" "}
                      {mappedLeads.length})
                    </p>
                    <div className="divide-y divide-stone-100">
                      {mappedLeads.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="py-1.5 text-xs">
                          <div className="font-semibold text-botanical-950 truncate">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-stone-500 truncate">
                            {[item.phone, item.email, item.website]
                              .filter(Boolean)
                              .join(" • ") || "No contact info"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {submitError && <p className="text-xs text-rose-600">{submitError}</p>}

            <div className="flex justify-end gap-2.5 pt-4 border-t border-stone-200/70">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isImporting}
                className="rounded-full h-10 px-5 text-sm"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isImporting || !parsed || mappedLeads.length === 0}
                className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full h-10 px-6 text-sm gap-2"
              >
                {isImporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>
                  {isImporting && importProgress
                    ? `Importing ${importProgress.done} / ${importProgress.total}...`
                    : isImporting
                      ? "Importing..."
                      : `Import ${mappedLeads.length || ""} Leads`}
                </span>
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
