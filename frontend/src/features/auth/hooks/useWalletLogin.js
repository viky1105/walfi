import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from "bs58";
import { useNavigate } from "react-router-dom";
import { useCallback, useState } from "react";

import { getChallenge, verifySignature } from "../api/authApi";
import { connectSocket } from "../../../shared/hooks/useSocket";

export default function useWalletLogin() {
  const wallet = useWallet();
  const navigate = useNavigate();
  const { connected, publicKey, signMessage } = wallet;
  const [phase, setPhase] = useState("idle");
  const [error, setError] = useState("");

  const login = useCallback(async () => {
    if (!connected || !publicKey || !signMessage) {
      setPhase("error");
      setError("Connect a wallet that can sign messages.");
      return false;
    }

    const address = publicKey.toBase58();
    setPhase("signing");
    setError("");

    try {
      const challenge = await getChallenge(address);
      const encodedMessage = new TextEncoder().encode(challenge.message);
      const signature = await signMessage(encodedMessage);
      const result = await verifySignature({
        wallet: address,
        message: challenge.message,
        signature: bs58.encode(signature),
      });

      localStorage.setItem("walfi_token", result.token);
      connectSocket();
      setPhase("idle");
      navigate("/dashboard");
      return true;
    } catch (err) {
      console.error("Sign message failed", err);
      const rejected = /reject|cancel|denied/i.test(err?.message || "");
      setPhase("error");
      setError(
        err?.response?.data?.message ||
          (rejected
            ? "Signature cancelled. You can try again when you're ready."
            : "Couldn't finish sign-in. Approve the message in your wallet and try again."),
      );
      return false;
    }
  }, [connected, navigate, publicKey, signMessage]);

  return {
    login,
    phase,
    error,
  };
}
