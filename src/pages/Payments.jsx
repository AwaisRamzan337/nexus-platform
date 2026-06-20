import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useWallet } from "../context/WalletContext";
import { useMeetings } from "../context/MeetingsContext";

const ALL_TABS = [
  { key: "deposit", label: "Deposit" },
  { key: "withdraw", label: "Withdraw" },
  { key: "transfer", label: "Transfer" },
  { key: "fund", label: "Fund a deal", investorOnly: true },
];

const STATUS_STYLES = {
  processing: "bg-gold/15 text-gold-dim border-gold/30",
  completed: "bg-success/10 text-success border-success/30",
};

const TYPE_LABELS = {
  deposit: "Deposit",
  withdraw: "Withdraw",
  transfer: "Transfer",
  "fund-deal": "Deal funding",
};

function formatMoney(n) {
  return `$${Number(n).toLocaleString()}`;
}

export default function Payments() {
  const { user } = useAuth();
  const { balance, transactions, deposit, withdraw, transfer, fundDeal } =
    useWallet();
  const { confirmedMeetings } = useMeetings();

  const [activeTab, setActiveTab] = useState("deposit");
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [error, setError] = useState("");

  const TABS = ALL_TABS.filter(
    (t) => !t.investorOnly || user?.role === "investor"
  );

  const counterparts = [
    ...new Set(confirmedMeetings.map((m) => m.counterpart)),
  ];

  function resetForm() {
    setAmount("");
    setRecipient("");
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (activeTab === "deposit") {
      deposit(amt);
    } else if (activeTab === "withdraw") {
      if (!withdraw(amt)) {
        setError("Insufficient balance for this withdrawal.");
        return;
      }
    } else if (activeTab === "transfer") {
      if (!recipient.trim()) {
        setError("Enter a recipient name.");
        return;
      }
      if (!transfer(amt, recipient.trim())) {
        setError("Insufficient balance for this transfer.");
        return;
      }
    } else if (activeTab === "fund") {
      if (!recipient.trim()) {
        setError("Select or enter an entrepreneur to fund.");
        return;
      }
      if (!fundDeal(amt, recipient.trim())) {
        setError("Insufficient balance to fund this deal.");
        return;
      }
    }

    resetForm();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Milestone 5"
        title="Payments"
        description="Simulated wallet, transfers, and deal funding — no real money moves here."
      />

      <div className="px-10 py-8 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8">
        <div>
          {/* Wallet balance card, styled like a payment card */}
          <div className="bg-ink rounded-sm p-6 text-parchment relative overflow-hidden mb-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full -translate-y-12 translate-x-12" />
            <p className="font-mono text-xs uppercase tracking-wider text-gold-dim mb-2">
              Wallet balance
            </p>
            <p className="font-display text-4xl mb-6">
              {formatMoney(balance)}
            </p>
            <div className="flex items-center justify-between text-xs font-mono text-slate-light">
              <span>{user?.name}</span>
              <span className="uppercase">{user?.role}</span>
            </div>
          </div>

          <div className="bg-white border border-ink/10 rounded-sm p-5">
            <div className="flex flex-wrap gap-2 mb-5">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => {
                    setActiveTab(t.key);
                    resetForm();
                  }}
                  className={`text-xs px-3 py-2 rounded-sm font-medium transition-colors ${
                    activeTab === t.key
                      ? "bg-ink text-parchment"
                      : "bg-parchment-dim text-ink hover:bg-ink/10"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate font-mono mb-1.5">
                  Amount (USD)
                </label>
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="1000"
                  className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm font-mono outline-none focus:border-gold"
                />
              </div>

              {(activeTab === "transfer" || activeTab === "fund") && (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate font-mono mb-1.5">
                    {activeTab === "fund" ? "Entrepreneur" : "Recipient"}
                  </label>
                  {activeTab === "fund" && counterparts.length > 0 ? (
                    <select
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm outline-none focus:border-gold bg-white"
                    >
                      <option value="">Select a counterpart</option>
                      {counterparts.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      placeholder="Name"
                      className="w-full border border-ink/15 rounded-sm px-3 py-2 text-sm outline-none focus:border-gold"
                    />
                  )}
                </div>
              )}

              {error && <p className="text-alert text-xs">{error}</p>}

              <button
                type="submit"
                className="w-full bg-gold hover:bg-gold-light text-ink font-medium text-sm py-2.5 rounded-sm transition-colors"
              >
                {activeTab === "deposit" && "Deposit funds"}
                {activeTab === "withdraw" && "Withdraw funds"}
                {activeTab === "transfer" && "Send transfer"}
                {activeTab === "fund" && "Fund this deal"}
              </button>
            </form>
          </div>
        </div>

        <div>
          <h3 className="font-display text-ink text-lg mb-3">
            Transaction history
          </h3>
          <div className="bg-white border border-ink/10 rounded-sm overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-ink/10 text-left">
                  <th className="px-4 py-3 text-xs uppercase tracking-wider text-slate font-mono">
                    Date
                  </th>
                  <th className="px-4 py-3 text-xs uppercase tracking-wider text-slate font-mono">
                    Type
                  </th>
                  <th className="px-4 py-3 text-xs uppercase tracking-wider text-slate font-mono">
                    Sender
                  </th>
                  <th className="px-4 py-3 text-xs uppercase tracking-wider text-slate font-mono">
                    Receiver
                  </th>
                  <th className="px-4 py-3 text-xs uppercase tracking-wider text-slate font-mono text-right">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-xs uppercase tracking-wider text-slate font-mono">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {transactions.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-slate-light text-sm"
                    >
                      No transactions yet.
                    </td>
                  </tr>
                )}
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate">
                      {t.date}
                    </td>
                    <td className="px-4 py-3 text-ink">
                      {TYPE_LABELS[t.type]}
                    </td>
                    <td className="px-4 py-3 text-ink">{t.sender}</td>
                    <td className="px-4 py-3 text-ink">{t.receiver}</td>
                    <td className="px-4 py-3 text-right font-mono text-ink">
                      {formatMoney(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-sm border font-mono uppercase ${STATUS_STYLES[t.status]}`}
                      >
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
