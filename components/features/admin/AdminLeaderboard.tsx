"use client";

import { ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface AdminLeaderboardProps {
  moderatorLeaderboard: any[];
  perModeratorTarget: number;
  onManageUsers: () => void;
  onSelectModerator: (userId: string) => void;
}

export function AdminLeaderboard({
  moderatorLeaderboard,
  perModeratorTarget,
  onManageUsers,
  onSelectModerator,
}: AdminLeaderboardProps) {
  return (
    <Card className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-botanical-700 text-paper shrink-0">
            <Users className="h-4.5 w-4.5 text-sage-200" />
          </div>
          <div>
            <h3 className="font-serif text-base font-bold text-botanical-900">
              Team Moderator Performance &amp; KPI Compliance
            </h3>
            <p className="text-xs text-stone-500">
              Database-aggregated moderator approach quotas, completed outreach,
              and target compliance today.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onManageUsers}
          className="text-xs h-8 text-botanical-800 border-stone-200 rounded-xl cursor-pointer"
        >
          <span>Manage Team &amp; Roles</span>
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </div>

      {moderatorLeaderboard.length === 0 ? (
        <div className="p-6 text-center text-xs text-stone-500">
          No moderator activity recorded today yet. When moderators log calls
          and approaches, compliance will appear here in real-time.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {moderatorLeaderboard.map((member: any) => (
            <div
              key={member.userId}
              onClick={() => onSelectModerator(member.userId)}
              className="rounded-xl border border-stone-200/90 bg-paper p-4 shadow-2xs space-y-3 hover:border-botanical-600 hover:shadow-sm transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-botanical-700 text-paper flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                    {member.name ? member.name.charAt(0) : "M"}
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-botanical-900 group-hover:text-botanical-700 truncate">
                      {member.name || "Moderator"}
                    </h4>
                    <p className="text-[11px] text-stone-400 truncate">
                      {member.email || "No email"}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-bold text-botanical-800 group-hover:bg-botanical-700 group-hover:text-paper transition-colors">
                  View KPI <ArrowRight className="h-2.5 w-2.5" />
                </span>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500">Meaningful Contacts</span>
                  <span className="font-bold text-botanical-900">
                    {member.meaningfulContactsToday ?? member.todayTouches} /{" "}
                    {perModeratorTarget}
                  </span>
                </div>
                <div className="w-full bg-oatmeal-200 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      member.isMet ? "bg-botanical-700" : "bg-terracotta-500"
                    }`}
                    style={{ width: `${member.progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] pt-0.5">
                  <span
                    className={
                      member.isMet
                        ? "text-emerald-700 font-bold"
                        : "text-stone-500"
                    }
                  >
                    {member.progressPercent}% of daily quota
                  </span>
                  {member.isMet ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                      ✓ Quota Met
                    </span>
                  ) : (
                    <span className="text-terracotta-700 font-semibold">
                      {member.toGo} to go
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-2 mt-2 border-t border-stone-100 text-center">
                  <div className="rounded-lg bg-oatmeal-100/70 px-1.5 py-1">
                    <div className="text-[11px] font-bold text-botanical-900">
                      {member.attemptsToday ?? member.todayTouches}
                    </div>
                    <div className="text-[9px] text-stone-500">Attempts</div>
                  </div>
                  <div className="rounded-lg bg-emerald-50/70 px-1.5 py-1">
                    <div className="text-[11px] font-bold text-emerald-800">
                      {member.qualifiedToday ?? 0}
                    </div>
                    <div className="text-[9px] text-emerald-700">Qualified</div>
                  </div>
                  <div className="rounded-lg bg-stone-100/80 px-1.5 py-1">
                    <div className="text-[11px] font-bold text-stone-800">
                      {member.reachRate ?? 0}%
                    </div>
                    <div className="text-[9px] text-stone-500">Reach Rate</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
