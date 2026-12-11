import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Copy } from "lucide-react";

import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import { getWallet } from "../api/walletApi";
import { ErrorState, LoadingBlock } from "../../../shared/components/ui/States";
import { copyText, shortAddress } from "../../../shared/format";

export default function WalletDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadWallet() {
      try {
        const data = await getWallet(id);
        setWallet(data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Couldn't load this wallet.");
      }
    }

    loadWallet();
  }, [id]);

  async function copyAddress() {
    try {
      await copyText(wallet.wallet_address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <DashboardLayout>
      <div className="rise mx-auto max-w-2xl">
        <button
          type="button"
          onClick={() => navigate("/dashboard/wallets")}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft size={16} />
          Wallets
        </button>
        {error ? (
          <ErrorState body={error} />
        ) : !wallet ? (
          <LoadingBlock label="Loading wallet" />
        ) : (
          <>
            <h1 className="text-[1.65rem] font-semibold tracking-tight">{wallet.nickname}</h1>
            <p className="mt-1 text-sm text-good">Watching for swaps</p>
            <div className="panel mt-5 p-4">
              <p className="text-xs text-muted">Address</p>
              <p className="mt-2 break-all font-mono text-sm">
                <span className="sm:hidden">{shortAddress(wallet.wallet_address, 8)}</span>
                <span className="hidden sm:inline">{wallet.wallet_address}</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={copyAddress} className="btn btn-ghost">
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Copied" : "Copy address"}
                </button>
                <Link to="/dashboard/activity" className="btn btn-primary">
                  View activity
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
