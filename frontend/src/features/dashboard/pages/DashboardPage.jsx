import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import DashboardStats from "../components/DashboardStats";
import WalletsPage from "../../wallets/pages/WalletsPage";
import ActivityFeed from "../../activity/components/ActivityFeed";
import AlertPanel from "../../alerts/components/AlertPanel";
import { copyText } from "../../../shared/format";

const UTILITY_TOKEN_CA = "FPd1DFZvYAtPFumaWmQpfCKcYRdG4vB463LWnYuBpump";

export default function DashboardPage() {
  const [copied, setCopied] = useState(false);
  const [statsVersion, setStatsVersion] = useState(0);

  async function copyTokenAddress() {
    try {
      await copyText(UTILITY_TOKEN_CA);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (err) {
      console.error("Unable to copy the utility token address.", err);
    }
  }

  return (
    <DashboardLayout>
      <div className="rise space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[1.65rem] font-semibold tracking-tight sm:text-[1.85rem]">
              Overview
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted">
              Watch wallets, review live swaps, and sign copy trades from one desk.
            </p>
          </div>
          <Link to="/dashboard/settings" className="btn btn-primary">
            Copy settings
          </Link>
        </div>

        <section className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs text-muted">walfi utility token</p>
            <p className="mt-1 truncate font-mono text-[13px] text-ink">{UTILITY_TOKEN_CA}</p>
          </div>
          <button type="button" onClick={copyTokenAddress} className="btn btn-ghost shrink-0">
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </section>

        <DashboardStats key={statsVersion} />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <WalletsPage embedded onChange={() => setStatsVersion((version) => version + 1)} />
          <div className="space-y-6">
            <ActivityFeed variant="panel" />
            <AlertPanel />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
