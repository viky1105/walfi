import { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { addWallet } from "../api/walletApi";

function isSolanaAddress(value) {
  try {
    new PublicKey(value.trim());
    return true;
  } catch {
    return false;
  }
}

export default function AddWalletForm({ onWalletAdded }) {
  const [nickname, setNickname] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved("");

    const name = nickname.trim();
    const address = walletAddress.trim();

    if (name.length < 1 || name.length > 32) {
      setError("Give this wallet a name, up to 32 characters.");
      return;
    }

    if (!isSolanaAddress(address)) {
      setError("That doesn't look like a Solana address.");
      return;
    }

    try {
      setLoading(true);
      await addWallet({
        nickname: name,
        wallet_address: address,
      });
      setNickname("");
      setWalletAddress("");
      setSaved(`${name} is now being watched.`);
      onWalletAdded();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Couldn't track that wallet. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold">Track a wallet</h2>
        <p className="mt-1 text-sm text-muted">
          Swaps from this address show up in Activity. Nothing is copied until you turn auto-copy on in Settings.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-[180px_1fr_auto] md:items-end">
        <label>
          <span className="label">Name</span>
          <input
            className="field"
            placeholder="Alpha trader"
            value={nickname}
            maxLength={32}
            onChange={(event) => setNickname(event.target.value)}
          />
        </label>
        <label>
          <span className="label">Address</span>
          <input
            className="field font-mono text-[13px]"
            placeholder="Solana address"
            value={walletAddress}
            spellCheck={false}
            onChange={(event) => setWalletAddress(event.target.value)}
          />
        </label>
        <button type="submit" disabled={loading} className="btn btn-primary h-11 md:mb-0">
          {loading ? "Tracking…" : "Track wallet"}
        </button>
      </div>
      {error ? <p className="mt-3 text-sm text-bad">{error}</p> : null}
      {saved ? <p className="mt-3 text-sm text-good">{saved}</p> : null}
    </form>
  );
}
