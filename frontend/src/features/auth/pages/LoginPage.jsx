import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { ShieldCheck, PenLine, Wallet } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";

import useWalletLogin from "../hooks/useWalletLogin";
import Container from "../../../shared/components/ui/Container/Container";
import Card from "../../../shared/components/ui/Card/Card";
import Logo from "../../../shared/components/ui/Logo/Logo";
import WalletMultiButton from "../../../shared/components/ui/WalletMultiButton/WalletMultiButton";

const STEPS = [
  { icon: Wallet, title: "Connect", body: "Phantom or Solflare. walfi never holds your keys." },
  { icon: PenLine, title: "Sign in", body: "A free message proves it's you. No transaction, no fee." },
  { icon: ShieldCheck, title: "You sign trades", body: "Copy signals are prepared. Nothing moves until you approve." },
];

export default function LoginPage() {
  const { login, phase, error } = useWalletLogin();
  const wallet = useWallet();
  const hasLoggedIn = useRef(false);
  const [hasSession] = useState(() => Boolean(localStorage.getItem("walfi_token")));

  useEffect(() => {
    async function autoLogin() {
      if (
        wallet.connected &&
        wallet.publicKey &&
        wallet.signMessage &&
        !hasLoggedIn.current
      ) {
        hasLoggedIn.current = true;
        await new Promise((resolve) => setTimeout(resolve, 400));
        const ok = await login();
        if (!ok) hasLoggedIn.current = false;
      }
    }

    autoLogin();

    if (!wallet.connected) {
      hasLoggedIn.current = false;
    }
  }, [login, wallet.connected, wallet.publicKey, wallet.signMessage]);

  if (hasSession) {
    return <Navigate to="/dashboard" replace />;
  }

  const signing = phase === "signing";

  return (
    <Container>
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col-reverse justify-center gap-10 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:gap-16">
        <div className="rise flex-1">
          <Logo />
          <p className="mt-8 text-xs font-medium uppercase tracking-[0.18em] text-faint">
            Solana copy trading
          </p>
          <h1 className="mt-3 max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
            Copy the smartest wallets.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-muted sm:text-base">
            Follow elite Solana traders, catch live swaps, and sign copy trades
            from your own wallet.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.title} className="panel p-4">
                <step.icon size={18} className="text-accent" />
                <p className="mt-3 text-sm font-semibold">{step.title}</p>
                <p className="mt-1 text-xs leading-5 text-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </div>

        <Card className="rise w-full max-w-md self-center">
          <h2 className="text-xl font-semibold tracking-tight">Sign in</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Connect your wallet, then approve the sign-in message. That message
            cannot move funds.
          </p>

          <ol className="mt-5 space-y-2 text-sm text-muted">
            <li className={wallet.connected ? "text-ink" : ""}>1. Connect wallet</li>
            <li className={signing ? "text-ink" : ""}>2. Sign the login message</li>
            <li>3. Open your desk</li>
          </ol>

          <div className="wallet-connect-block mt-6">
            <WalletMultiButton />
          </div>

          {signing ? (
            <p className="mt-4 text-sm text-accent" role="status">
              Check your wallet and approve the sign-in message.
            </p>
          ) : null}

          {error ? (
            <div className="mt-4 rounded-xl border border-bad/30 bg-bad/10 px-3 py-3 text-sm text-ink">
              <p>{error}</p>
              {wallet.connected ? (
                <button type="button" onClick={() => login()} className="btn btn-ghost mt-3 h-9">
                  Try sign-in again
                </button>
              ) : null}
            </div>
          ) : null}

          <p className="mt-6 text-center text-xs text-faint">
            Non-custodial · You sign every trade
          </p>
        </Card>
      </div>
    </Container>
  );
}
