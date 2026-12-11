import { useCallback, useEffect, useState } from "react";

import WalletList from "../components/WalletList";
import AddWalletForm from "../components/AddWalletForm";
import { getWallets } from "../api/walletApi";
import { getWalletScores } from "../api/scoreApi";
import { ErrorState, LoadingBlock, PageHeader } from "../../../shared/components/ui/States";

export default function WalletsPage({ embedded = false, onChange }) {
  const [wallets, setWallets] = useState([]);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWallets = useCallback(async () => {
    setError("");
    try {
      const walletData = await getWallets();
      setWallets(Array.isArray(walletData) ? walletData : []);
      const scoreData = await getWalletScores();
      setScores(Array.isArray(scoreData) ? scoreData : []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Couldn't load tracked wallets.");
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await loadWallets();
    onChange?.();
  }, [loadWallets, onChange]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadWallets();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadWallets]);

  return (
    <div className="space-y-5 rise">
      {embedded ? (
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Tracked wallets</h2>
            <p className="mt-1 text-sm text-muted">Addresses you're watching right now.</p>
          </div>
        </div>
      ) : (
        <PageHeader
          title="Wallets"
          description="Watch Solana addresses. Their swaps land in Activity, and auto-copy can prepare a matching trade for you to sign."
        />
      )}

      <AddWalletForm onWalletAdded={refresh} />

      {loading ? (
        <LoadingBlock label="Loading wallets" />
      ) : error ? (
        <ErrorState body={error} onRetry={loadWallets} />
      ) : (
        <WalletList wallets={wallets} scores={scores} onWalletDeleted={refresh} />
      )}
    </div>
  );
}
