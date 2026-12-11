import { Link } from "react-router-dom";
import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import { PageHeader } from "../../../shared/components/ui/States";

const steps = [
  {
    title: "Connect and sign in",
    body: "Use Phantom or Solflare. The login message is free and cannot move SOL.",
  },
  {
    title: "Track a wallet",
    body: "Add the address you want to follow. walfi watches it for swaps.",
  },
  {
    title: "Set size and slippage",
    body: "In Settings, choose how much SOL each copy uses. Leave auto-copy off until the size looks right.",
  },
  {
    title: "Sign the trade",
    body: "Prepared trades land on the Trades page. Nothing is broadcast until you approve it.",
  },
];

export default function DocsPage() {
  return (
    <DashboardLayout>
      <div className="rise mx-auto max-w-3xl space-y-6">
        <PageHeader
          title="How walfi works"
          description="A non-custodial copy desk. You follow wallets, walfi prepares swaps, and your wallet signs them."
        />

        <ol className="space-y-3">
          {steps.map((step, index) => (
            <li key={step.title} className="panel flex gap-4 p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/8 text-xs font-semibold">
                {index + 1}
              </span>
              <div>
                <h2 className="text-sm font-semibold">{step.title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/dashboard/wallets" className="panel p-4 hover:border-line-strong">
            <h3 className="text-sm font-semibold">Wallets</h3>
            <p className="mt-1 text-sm text-muted">Add the addresses you want to follow.</p>
          </Link>
          <Link to="/dashboard/settings" className="panel p-4 hover:border-line-strong">
            <h3 className="text-sm font-semibold">Settings</h3>
            <p className="mt-1 text-sm text-muted">Size, slippage, Telegram, and the auto-copy switch.</p>
          </Link>
          <Link to="/dashboard/paperTrades" className="panel p-4 hover:border-line-strong">
            <h3 className="text-sm font-semibold">Trades</h3>
            <p className="mt-1 text-sm text-muted">Review a quote and sign it in your wallet.</p>
          </Link>
        </div>

        <section className="panel p-4 text-sm leading-6 text-muted">
          <h2 className="text-sm font-semibold text-ink">Safety</h2>
          <p className="mt-2">
            Start with a small order size. Auto-copy only prepares a transaction. If a quote looks wrong, cancel it in the wallet prompt. walfi does not store your seed phrase.
          </p>
        </section>
      </div>
    </DashboardLayout>
  );
}
