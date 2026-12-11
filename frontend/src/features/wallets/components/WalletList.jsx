import { Link } from "react-router-dom";
import WalletCard from "./WalletCard";
import { EmptyState } from "../../../shared/components/ui/States";

export default function WalletList({ wallets, scores, onWalletDeleted }) {
  if (!wallets.length) {
    return (
      <EmptyState
        title="No wallets yet"
        body="Track a Solana address to start seeing its swaps. You can copy them later from Settings."
        action={
          <Link to="/dashboard/docs" className="btn btn-ghost">
            How tracking works
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-3">
      {wallets.map((wallet) => {
        const score = scores.find((item) => item.id === wallet.id);

        return (
          <WalletCard
            key={wallet.id}
            wallet={wallet}
            score={score}
            onWalletDeleted={onWalletDeleted}
          />
        );
      })}
    </div>
  );
}
