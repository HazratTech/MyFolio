"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Zap,
  Play,
  Pause,
  RefreshCw,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface OutreachConfigData {
  channel: "partners" | "leads";
  enabled: boolean;
  dailyLimit: number;
  minDelaySeconds: number;
  maxDelaySeconds: number;
  weekdaysOnly: boolean;
  skipGenericPartnerInboxes: boolean;
  sentTodayCount: number;
  nextSendAfter?: string | null;
  lastSentAt?: string | null;
  lastHarvestAt?: string | null;
}

interface OutreachLogItem {
  _id: string;
  action: "send" | "harvest";
  targetName: string;
  toEmail?: string;
  status: "sent" | "failed" | "info";
  details?: string;
  createdAt: string;
}

interface OutreachAutopilotCardProps {
  channel: "partners" | "leads";
  onActionComplete?: () => void;
}

export function OutreachAutopilotCard({
  channel,
  onActionComplete,
}: OutreachAutopilotCardProps) {
  const [config, setConfig] = useState<OutreachConfigData | null>(null);
  const [queuedCount, setQueuedCount] = useState(0);
  const [logs, setLogs] = useState<OutreachLogItem[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [runningAction, setRunningAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadState = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/admin/outreach-config?channel=${channel}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        setQueuedCount(data.queuedCount || 0);
        setLogs(data.logs || []);
      }
    } finally {
      setLoading(false);
    }
  }, [channel]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const updateConfig = async (patch: Partial<OutreachConfigData>) => {
    if (!config) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/outreach-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, ...patch }),
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
      }
    } finally {
      setSaving(false);
    }
  };

  const triggerManualAction = async (action: "harvest" | "sendOne") => {
    setRunningAction(action);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/outreach-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, action }),
      });
      const data = await res.json();
      if (data.success) {
        if (action === "harvest") {
          const r = data.result;
          setNotice(
            channel === "partners"
              ? `Harvested +${r?.partners?.added || 0} partners, prepared ${r?.partners?.pitchesPrepared || 0} pitches.`
              : `Harvested +${r?.leads?.added || 0} new AI-verified leads.`
          );
        } else {
          const r = data.result;
          setNotice(
            r?.sent
              ? `Sent to ${r.target} (${r.to}). Next cooldown: ${r.nextDelaySeconds}s.`
              : r?.reason || r?.error || "No eligible email queued."
          );
        }
        await loadState();
        onActionComplete?.();
      } else {
        setNotice(data.error || "Action failed");
      }
    } finally {
      setRunningAction(null);
    }
  };

  if (loading || !config) {
    return (
      <div className="h-16 rounded-2xl border border-slate-200 bg-white animate-pulse" />
    );
  }

  const label =
    channel === "partners"
      ? "Shopify Partners Email Autopilot"
      : "Lead Radar Email Autopilot";

  const nextWaitSec =
    config.nextSendAfter && new Date(config.nextSendAfter) > new Date()
      ? Math.ceil(
          (new Date(config.nextSendAfter).getTime() - Date.now()) / 1000
        )
      : 0;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
      {/* Compact Header Strip */}
      <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
              config.enabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                : "bg-slate-100 border-slate-200 text-slate-500"
            }`}
          >
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-950">{label}</h3>
              <span
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                  config.enabled
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {config.enabled ? "ACTIVE (1-3m Drip)" : "PAUSED"}
              </span>
            </div>
            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
              Sent today:{" "}
              <strong className="text-slate-800">
                {config.sentTodayCount} / {config.dailyLimit}
              </strong>{" "}
              · Ready in queue:{" "}
              <strong className="text-slate-800">{queuedCount}</strong>
              {nextWaitSec > 0 ? ` · Cooldown: ${nextWaitSec}s` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={() => updateConfig({ enabled: !config.enabled })}
            className={`h-8 px-3 rounded-xl text-xs font-semibold ${
              config.enabled
                ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            {config.enabled ? (
              <>
                <Pause className="w-3.5 h-3.5 mr-1.5" />
                Pause Autopilot
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 mr-1.5" />
                Enable Autopilot
              </>
            )}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setExpanded(!expanded)}
            className="h-8 px-3 rounded-xl text-xs border-slate-200 text-slate-700"
          >
            Settings &amp; Logs
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5 ml-1" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 ml-1" />
            )}
          </Button>
        </div>
      </div>

      {notice && (
        <div className="mx-5 mb-3 px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
          {notice}
        </div>
      )}

      {/* Expanded Settings + Logs */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/60 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Daily Email Cap
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={config.dailyLimit}
                onChange={(e) =>
                  updateConfig({ dailyLimit: Number(e.target.value) })
                }
                className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg border border-slate-200 text-slate-900"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Delay Between Emails
              </label>
              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-800 pt-1">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                {Math.round(config.minDelaySeconds / 60)}–
                {Math.round(config.maxDelaySeconds / 60)} min random
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-700">
                  Run Schedule
                </p>
                <p className="text-[11px] text-slate-500">
                  {config.weekdaysOnly ? "Mon–Fri only" : "Every day (Mon–Sun)"}
                </p>
              </div>
              <input
                type="checkbox"
                checked={!config.weekdaysOnly}
                onChange={(e) =>
                  updateConfig({ weekdaysOnly: !e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300"
              />
            </div>

            {channel === "partners" && (
              <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-700">
                    Include hello@ / info@
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Founder emails prioritized 1st
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={!config.skipGenericPartnerInboxes}
                  onChange={(e) =>
                    updateConfig({
                      skipGenericPartnerInboxes: !e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!!runningAction}
              onClick={() => triggerManualAction("harvest")}
              className="h-8 px-3 rounded-xl text-xs bg-white border-slate-200 text-slate-800"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${
                  runningAction === "harvest" ? "animate-spin" : ""
                }`}
              />
              Run Harvest &amp; Prep Now
            </Button>

            <Button
              type="button"
              size="sm"
              disabled={!!runningAction}
              onClick={() => triggerManualAction("sendOne")}
              className="h-8 px-3 rounded-xl text-xs bg-slate-950 hover:bg-black text-white"
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />
              {runningAction === "sendOne"
                ? "Sending 1..."
                : "Send Next 1 Email Now"}
            </Button>
          </div>

          {/* Recent Logs */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Recent Autopilot Activity ({logs.length})
            </div>
            {logs.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 text-center">
                No automated runs yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                {logs.map((log) => (
                  <div
                    key={log._id}
                    className="px-4 py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {log.status === "sent" ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : log.status === "failed" ? (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      )}
                      <span className="font-semibold text-slate-900 truncate">
                        {log.targetName}
                      </span>
                      {log.toEmail && (
                        <span className="font-mono text-[11px] text-slate-500 truncate">
                          ({log.toEmail})
                        </span>
                      )}
                      {log.details && !log.toEmail && (
                        <span className="text-[11px] text-slate-500 truncate">
                          — {log.details}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {new Date(log.createdAt).toLocaleString("en-IN", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
