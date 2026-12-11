import { useEffect, useState } from "react";
import { getSettings, saveSettings, generateLinkCode } from "../api/settingsApi";
import { useWallet } from "@solana/wallet-adapter-react";
import { Modal } from "../../../shared/components/ui/States";
import { shortAddress } from "../../../shared/format";

export default function CopySettingsForm() {
  const { publicKey } = useWallet();
  const [settings, setSettings] = useState({
    enabled: false,
    fixed_sol: "0.1",
    slippage_bps: "50",
  });
  const [savedEnabled, setSavedEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState("muted");
  const [linkCodeData, setLinkCodeData] = useState(null);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [linkMessage, setLinkMessage] = useState("");
  const [telegramLinked, setTelegramLinked] = useState(false);
  const [confirmEnable, setConfirmEnable] = useState(false);
  const [loadError, setLoadError] = useState("");
  const executionWallet = publicKey?.toBase58() ?? "";

  async function load() {
    try {
      setLoadError("");
      const data = await getSettings();
      const enabled = data?.enabled ?? false;
      setSettings({
        enabled,
        fixed_sol: data?.fixed_sol?.toString() ?? "0.1",
        slippage_bps: data?.slippage_bps?.toString() ?? "50",
      });
      setSavedEnabled(enabled);
      setTelegramLinked(Boolean(data?.telegram_chat_id));
    } catch (err) {
      console.error(err);
      setLoadError(err.response?.data?.message || "Couldn't load copy settings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void load();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  async function persist() {
    setSaving(true);
    setMessage("");

    try {
      if (!executionWallet) {
        setMessageTone("bad");
        setMessage("Connect the wallet you use to sign copy trades before saving.");
        return;
      }

      const fixedSol = Number(settings.fixed_sol);
      const slippageBps = Number(settings.slippage_bps);

      if (!Number.isFinite(fixedSol) || fixedSol <= 0) {
        setMessageTone("bad");
        setMessage("Order size must be greater than 0 SOL.");
        return;
      }

      if (!Number.isInteger(slippageBps) || slippageBps < 0 || slippageBps > 1500) {
        setMessageTone("bad");
        setMessage("Slippage must be a whole number of basis points from 0 to 1500 (15%).");
        return;
      }

      await saveSettings({
        enabled: settings.enabled,
        fixed_sol: fixedSol,
        slippage_bps: slippageBps,
      });
      setSavedEnabled(settings.enabled);
      setMessageTone("good");
      setMessage("Settings saved.");
    } catch (err) {
      console.error(err);
      setMessageTone("bad");
      setMessage(err.response?.data?.message || "Unable to save settings.");
    } finally {
      setSaving(false);
      setConfirmEnable(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (settings.enabled && !savedEnabled) {
      setConfirmEnable(true);
      return;
    }

    await persist();
  }

  const slippagePct = Number(settings.slippage_bps);
  const slippageLabel = Number.isFinite(slippagePct) ? `${(slippagePct / 100).toFixed(2)}%` : "—";

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <section className="panel p-4 sm:p-5">
        <h2 className="text-base font-semibold">Telegram alerts</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Link the official walfi bot. You don't create a bot or look up a chat id.
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>Generate a short-lived code.</li>
          <li>Open the bot, or paste the code into the chat.</li>
          <li>The bot confirms the link.</li>
        </ol>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
          <button
            type="button"
            onClick={async () => {
              setGeneratingCode(true);
              setLinkMessage("");
              try {
                const data = await generateLinkCode();
                setLinkCodeData(data);
                setLinkMessage("Code ready. Open the bot before it expires.");
              } catch (err) {
                console.error(err);
                setLinkMessage(err.response?.data?.message || "Unable to generate a link code.");
              } finally {
                setGeneratingCode(false);
              }
            }}
            disabled={generatingCode}
            className="btn btn-ghost"
          >
            {generatingCode ? "Generating…" : "Generate link code"}
          </button>
          <p className="text-sm font-medium text-ink">
            {telegramLinked ? "Bot linked" : "Bot not linked"}
          </p>
        </div>
        {linkCodeData ? (
          <div className="inset mt-4 p-4 text-sm">
            <p className="text-xs text-muted">Your link code</p>
            <p className="mt-1 break-all font-mono text-base text-ink">{linkCodeData.code}</p>
            <p className="mt-2 text-muted">
              Expires {new Date(linkCodeData.expires_at).toLocaleString()}
            </p>
            {linkCodeData.bot_url ? (
              <a
                href={linkCodeData.bot_url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary mt-3"
              >
                Open walfi bot
              </a>
            ) : null}
          </div>
        ) : null}
        {linkMessage ? <p className="mt-3 text-sm text-muted">{linkMessage}</p> : null}
      </section>

      {loading ? (
        <div className="panel h-40 animate-pulse" aria-label="Loading settings" />
      ) : loadError ? (
        <div className="rounded-2xl border border-bad/30 bg-bad/10 p-4 text-sm">
          <p>{loadError}</p>
          <button type="button" onClick={load} className="btn btn-ghost mt-3">
            Try again
          </button>
        </div>
      ) : (
        <section className="panel space-y-4 p-4 sm:p-5">
          <div>
            <h2 className="text-base font-semibold">Auto-copy</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              When a tracked wallet buys, walfi prepares a swap for this size. You still sign it.
            </p>
          </div>

          <label className="inset flex items-center justify-between gap-4 p-4">
            <span>
              <span className="block text-sm font-medium">Prepare copy trades</span>
              <span className="mt-1 block text-xs text-muted">Off by default. Turning this on is the risky switch.</span>
            </span>
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(event) =>
                setSettings((prev) => ({
                  ...prev,
                  enabled: event.target.checked,
                }))
              }
              className="h-5 w-5 accent-white"
              aria-label="Enable auto copy"
            />
          </label>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="inset p-4">
              <p className="text-xs text-muted">Signing wallet</p>
              <p className="mt-1 break-all font-mono text-sm">
                {executionWallet ? shortAddress(executionWallet, 6) : "No wallet connected"}
              </p>
              <p className="mt-2 text-xs leading-5 text-faint">
                Saved from the wallet you signed in with. It is never typed in here.
              </p>
            </div>
            <label className="inset p-4">
              <span className="label">Order size (SOL)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={settings.fixed_sol}
                onChange={(event) =>
                  setSettings((prev) => ({
                    ...prev,
                    fixed_sol: event.target.value,
                  }))
                }
                className="field"
              />
            </label>
            <label className="inset p-4">
              <span className="label">Max slippage (bps) · {slippageLabel}</span>
              <input
                type="number"
                min="0"
                max="1500"
                value={settings.slippage_bps}
                onChange={(event) =>
                  setSettings((prev) => ({
                    ...prev,
                    slippage_bps: event.target.value,
                  }))
                }
                className="field"
              />
              <span className="mt-2 block text-xs text-faint">50 bps is 0.5%. This is passed to the quote.</span>
            </label>
            <div className="inset p-4 text-sm text-muted">
              <p className="text-xs text-faint">What gets saved</p>
              <ul className="mt-2 space-y-1.5">
                <li>Your signed-in wallet prepares the swap.</li>
                <li>Telegram only receives alerts, not keys.</li>
                <li>Every live transaction still needs your signature.</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className={`text-sm ${messageTone === "bad" ? "text-bad" : messageTone === "good" ? "text-good" : "text-muted"}`}>
              {message}
            </p>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Saving…" : "Save settings"}
            </button>
          </div>
        </section>
      )}

      <Modal
        open={confirmEnable}
        title="Turn on auto-copy?"
        onClose={() => {
          if (!saving) setConfirmEnable(false);
        }}
      >
        <p className="text-sm leading-6 text-muted">
          walfi will prepare a {settings.fixed_sol || "0"} SOL buy whenever a tracked wallet buys.
          You still have to sign each transaction. Nothing is sent until you approve it in your wallet.
        </p>
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setConfirmEnable(false)} disabled={saving}>
            Not now
          </button>
          <button type="button" className="btn btn-primary flex-1" onClick={persist} disabled={saving}>
            {saving ? "Saving…" : "Turn on"}
          </button>
        </div>
      </Modal>
    </form>
  );
}
