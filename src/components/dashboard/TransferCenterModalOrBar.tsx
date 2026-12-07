"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { CenterSummary } from "@/types/upskill";

export interface TransferCenterModalOrBarProps {
  studentName: string;
  currentCenter: CenterSummary;
  centers: CenterSummary[];
  isTransferring: boolean;
  onTransfer: (targetCenterId: string) => void;
}

export function TransferCenterModalOrBar({
  studentName,
  currentCenter,
  centers,
  isTransferring,
  onTransfer,
}: TransferCenterModalOrBarProps) {
  const availableTargets = centers.filter(
    (center) => center.id !== currentCenter.id
  );
  const [selectedTarget, setSelectedTarget] = useState<string>(
    availableTargets[0]?.id ?? ""
  );

  const effectiveTarget = availableTargets.some((c) => c.id === selectedTarget)
    ? selectedTarget
    : (availableTargets[0]?.id ?? "");

  return (
    <Card
      title="Center Mobility"
      subtitle="Transfer learner between centers without losing goals, skills, or progress"
      actions={<Badge variant="neutral">{currentCenter.name}</Badge>}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="transfer-center-select" className="sr-only">
          Target center for {studentName}
        </label>
        <select
          id="transfer-center-select"
          value={effectiveTarget}
          disabled={isTransferring || availableTargets.length === 0}
          onChange={(event) => setSelectedTarget(event.target.value)}
          className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
        >
          {availableTargets.map((center) => (
            <option key={center.id} value={center.id}>
              Move to {center.name} ({center.code})
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={!effectiveTarget || isTransferring}
          onClick={() => onTransfer(effectiveTarget)}
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isTransferring ? "Transferring..." : "Transfer Center"}
        </button>
      </div>
    </Card>
  );
}
