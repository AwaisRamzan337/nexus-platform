import { createContext, useContext, useState } from "react";
import { useAuth } from "./AuthContext";

const WalletContext = createContext(null);
const STORAGE_KEY = "nexus_wallet_state";

function loadInitial() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);

  return {
    balance: 25000,
    transactions: [
      {
        id: "txn-1",
        type: "deposit",
        amount: 10000,
        sender: "Bank Transfer",
        receiver: "Wallet",
        status: "completed",
        date: new Date().toLocaleDateString(),
      },
      {
        id: "txn-2",
        type: "fund-deal",
        amount: 15000,
        sender: "You",
        receiver: "Bilal Ahmed",
        status: "completed",
        date: new Date().toLocaleDateString(),
      },
    ],
  };
}

export function WalletProvider({ children }) {
  const [state, setState] = useState(loadInitial);
  const { user } = useAuth();

  function persist(next) {
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function addTransaction(txn) {
    const id = `txn-${Date.now()}`;
    const pending = {
      id,
      status: "processing",
      date: new Date().toLocaleDateString(),
      ...txn,
    };

    setState((prev) => {
      const next = { ...prev, transactions: [pending, ...prev.transactions] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });

    setTimeout(() => {
      setState((prev) => {
        let newBalance = prev.balance;
        if (txn.type === "deposit") newBalance += txn.amount;
        if (txn.type === "withdraw") newBalance -= txn.amount;
        if (txn.type === "transfer" || txn.type === "fund-deal")
          newBalance -= txn.amount;

        const next = {
          balance: newBalance,
          transactions: prev.transactions.map((t) =>
            t.id === id ? { ...t, status: "completed" } : t
          ),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    }, 1400);
  }

  function deposit(amount) {
    addTransaction({
      type: "deposit",
      amount,
      sender: "Bank Transfer",
      receiver: "Wallet",
    });
  }

  function withdraw(amount) {
    if (amount > state.balance) return false;
    addTransaction({
      type: "withdraw",
      amount,
      sender: "Wallet",
      receiver: "Bank Account",
    });
    return true;
  }

  function transfer(amount, recipient) {
    if (amount > state.balance) return false;
    addTransaction({
      type: "transfer",
      amount,
      sender: user?.name || "You",
      receiver: recipient,
    });
    return true;
  }

  function fundDeal(amount, entrepreneur) {
    if (amount > state.balance) return false;
    addTransaction({
      type: "fund-deal",
      amount,
      sender: user?.name || "You",
      receiver: entrepreneur,
    });
    return true;
  }

  return (
    <WalletContext.Provider
      value={{
        balance: state.balance,
        transactions: state.transactions,
        deposit,
        withdraw,
        transfer,
        fundDeal,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
