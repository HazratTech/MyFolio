"use client";

import React, { useState, useMemo } from "react";
import {
  ArrowRightLeft,
  CheckCircle2,
  Landmark,
  Banknote,
  Edit3,
  RotateCcw,
  X,
  Loader2,
  Layers,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  BusinessProfileRecord,
  ConversionRecord,
  InvoiceRecord,
  PaymentRecord,
  SettlementHop,
} from "./types";

interface HopDraft {
  hopType: "SWAP" | "TRANSFER";
  platform: string;
  fromAsset: string;
  fromAmount: string;
  toAsset: string;
  toAmount: string;
  feeAmount: string;
  feeAsset: string;
  txId: string;
}

interface ReconciliationBoardProps {
  payments: PaymentRecord[];
  conversions: ConversionRecord[];
  invoices: InvoiceRecord[];
  profile: BusinessProfileRecord | null;
  onRefresh: () => void;
}

export default function ReconciliationBoard({
  payments,
  conversions,
  invoices,
  profile,
  onRefresh,
}: ReconciliationBoardProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingConversion, setEditingConversion] =
    useState<ConversionRecord | null>(null);

  const [conversionMode, setConversionMode] = useState<"BANK_TRANSFER" | "CASH">(
    "BANK_TRANSFER"
  );
  const [payoutStatus, setPayoutStatus] = useState<
    "RECONCILED" | "PROCESSING" | "PENDING" | "ON_HOLD"
  >("RECONCILED");
  const [platform, setPlatform] = useState("Binance P2P");
  const [hasSwap, setHasSwap] = useState(false);
  const [receivedAsset, setReceivedAsset] = useState("USDT");
  const [receivedAmount, setReceivedAmount] = useState("");
  const [swapPlatform, setSwapPlatform] = useState("");
  const [swapTxHash, setSwapTxHash] = useState("");
  const [networkFeeCrypto, setNetworkFeeCrypto] = useState("0");
  const [networkFeeAsset, setNetworkFeeAsset] = useState("USDT");
  const [settlementHops, setSettlementHops] = useState<HopDraft[]>([]);
  const [disposedAsset, setDisposedAsset] = useState("USDT");
  const [disposedAmount, setDisposedAmount] = useState("");
  const [p2pRate, setP2pRate] = useState("91.5");
  const [receivedINR, setReceivedINR] = useState("");
  const [bankAccount, setBankAccount] = useState("HDFC Primary");
  const [customBankAccount, setCustomBankAccount] = useState("");
  const [bankUTR, setBankUTR] = useState("");
  const [bankCreditDate, setBankCreditDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [orderId, setOrderId] = useState("");
  const [buyerSellerReference, setBuyerSellerReference] = useState("");
  const [exchangeFeeINR, setExchangeFeeINR] = useState("0");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const savedBanks = useMemo(() => {
    const list =
      profile?.bankAccounts?.map((b) =>
        b.bankName ? `${b.accountName} (${b.bankName})` : b.accountName
      ) || [];
    return list.length > 0 ? list : ["HDFC Primary (HDFC Bank)", "SBI Account"];
  }, [profile]);

  const reconciledPaymentIds = useMemo(() => {
    const set = new Set<string>();
    conversions.forEach((c) => {
      if (c.paymentId) set.add(c.paymentId);
      if (c.paymentIds) c.paymentIds.forEach((id) => set.add(id));
    });
    return set;
  }, [conversions]);

  const pendingPayments = useMemo(() => {
    return payments.filter((p) => {
      if (reconciledPaymentIds.has(p._id)) return false;
      const inv = invoices.find((i) => i._id === p.invoiceId);
      return !inv || inv.reconciliationStatus !== "RECONCILED";
    });
  }, [payments, invoices, reconciledPaymentIds]);

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openBatchReconcile = (idsToReconcile: string[]) => {
    const targetPayments = pendingPayments.filter((p) =>
      idsToReconcile.includes(p._id)
    );
    if (targetPayments.length === 0) return;

    const totalCryptoRaw = targetPayments.reduce(
      (sum, p) => sum + Number(p.amountCrypto || 0),
      0
    );
    const totalCrypto = Number(totalCryptoRaw.toFixed(6));
    const totalAppliedUsd = Number(
      targetPayments
        .reduce(
          (sum, p) =>
            sum +
            Number(
              p.appliedAmount ??
                (p.fiatValueINRAtReceipt ? p.fiatValueINRAtReceipt / 87.5 : p.amountCrypto || 0)
            ),
          0
        )
        .toFixed(2)
    );
    const primaryAsset = (targetPayments[0].asset || "USDT").toUpperCase();
    const isStable = ["USDT", "USDC", "USD", "BUSD", "DAI", "FDUSD"].includes(primaryAsset);
    const defaultRate = 91.5;
    const defaultDisposed = isStable ? totalCrypto : totalAppliedUsd > 0 ? totalAppliedUsd : totalCrypto;

    setSelectedIds(idsToReconcile);
    setEditingConversion(null);
    setConversionMode("BANK_TRANSFER");
    setPayoutStatus("RECONCILED");
    setPlatform(isStable ? "Binance P2P" : "WazirX / CoinDCX");
    setHasSwap(!isStable);
    setReceivedAsset(primaryAsset);
    setReceivedAmount(String(totalCrypto));
    setSwapPlatform(!isStable ? "Binance Spot (TRX → USDT)" : "");
    setSwapTxHash("");
    setNetworkFeeCrypto("0");
    setNetworkFeeAsset("USDT");

    if (!isStable) {
      const estUsdt = totalAppliedUsd > 0 ? totalAppliedUsd : totalCrypto;
      const netAfterTransfer = Number(Math.max(0, estUsdt - 1).toFixed(6));
      setSettlementHops([
        {
          hopType: "SWAP",
          platform: "Binance Spot",
          fromAsset: primaryAsset,
          fromAmount: String(totalCrypto),
          toAsset: "USDT",
          toAmount: String(estUsdt),
          feeAmount: "0",
          feeAsset: "USDT",
          txId: "",
        },
        {
          hopType: "TRANSFER",
          platform: "Binance → Indian Exchange (TRC20)",
          fromAsset: "USDT",
          fromAmount: String(estUsdt),
          toAsset: "USDT",
          toAmount: String(netAfterTransfer),
          feeAmount: "1",
          feeAsset: "USDT",
          txId: "",
        },
      ]);
      setDisposedAsset("USDT");
      setDisposedAmount(String(netAfterTransfer));
      setP2pRate(String(defaultRate));
      setReceivedINR(String(Math.round(netAfterTransfer * defaultRate)));
    } else {
      setSettlementHops([]);
      setDisposedAsset(primaryAsset);
      setDisposedAmount(String(defaultDisposed));
      setP2pRate(String(defaultRate));
      setReceivedINR(String(Math.round(defaultDisposed * defaultRate)));
    }
    setBankAccount(savedBanks[0] || "HDFC Bank");
    setCustomBankAccount("");
    setBankUTR("");
    setBankCreditDate(new Date().toISOString().split("T")[0]);
    setOrderId("");
    setBuyerSellerReference("");
    setExchangeFeeINR("0");
    setNotes("");
    setShowModal(true);
  };

  const openEditConversion = (
    conv: ConversionRecord,
    forceStatus?: "RECONCILED" | "PROCESSING" | "PENDING" | "ON_HOLD"
  ) => {
    setEditingConversion(conv);
    setConversionMode(conv.conversionMode === "CASH" ? "CASH" : "BANK_TRANSFER");
    setPayoutStatus(forceStatus || conv.status || "RECONCILED");
    setPlatform(conv.platform || "Binance P2P");
    const origAsset = conv.receivedAsset || conv.disposedAsset || "USDT";
    const origAmt = conv.receivedAmount ?? conv.disposedAmount;
    setReceivedAsset(origAsset);
    setReceivedAmount(String(origAmt));
    setHasSwap(
      Boolean(conv.receivedAsset && conv.receivedAsset !== conv.disposedAsset) ||
        Boolean(conv.swapPlatform) ||
        Number(conv.networkFeeCrypto || 0) > 0
    );
    setSwapPlatform(conv.swapPlatform || "");
    setSwapTxHash(conv.swapTxHash || "");
    setNetworkFeeCrypto(String(conv.networkFeeCrypto || 0));
    setNetworkFeeAsset(conv.networkFeeAsset || conv.disposedAsset || "USDT");
    setSettlementHops(
      Array.isArray(conv.settlementHops)
        ? conv.settlementHops.map((h) => ({
            hopType: h.hopType || "TRANSFER",
            platform: h.platform || "",
            fromAsset: h.fromAsset || "",
            fromAmount: String(h.fromAmount ?? ""),
            toAsset: h.toAsset || "",
            toAmount: String(h.toAmount ?? ""),
            feeAmount: String(h.feeAmount ?? "0"),
            feeAsset: h.feeAsset || "",
            txId: h.txId || "",
          }))
        : []
    );
    setDisposedAsset(conv.disposedAsset || "USDT");
    setDisposedAmount(String(conv.disposedAmount));
    const derivedRate =
      conv.disposedAmount > 0 ? conv.receivedINR / conv.disposedAmount : 0;
    setP2pRate(derivedRate ? derivedRate.toFixed(2) : "91.5");
    setReceivedINR(String(conv.receivedINR));
    const matchingBank = savedBanks.includes(conv.bankAccount)
      ? conv.bankAccount
      : "__CUSTOM__";
    setBankAccount(matchingBank);
    setCustomBankAccount(matchingBank === "__CUSTOM__" ? conv.bankAccount : "");
    setBankUTR(conv.bankUTR || "");
    setBankCreditDate(
      conv.bankCreditDate ||
        (forceStatus === "RECONCILED" ? new Date().toISOString().split("T")[0] : "")
    );
    setOrderId(conv.orderId || "");
    setBuyerSellerReference(conv.buyerSellerReference || "");
    setExchangeFeeINR(String(conv.exchangeFeeINR || 0));
    setNotes(conv.notes || "");
    setShowModal(true);
  };

  const handleAmountOrRateChange = (amt: string, rate: string) => {
    setDisposedAmount(amt);
    setP2pRate(rate);
    const numAmt = Number(amt);
    const numRate = Number(rate);
    if (!Number.isNaN(numAmt) && !Number.isNaN(numRate) && numRate > 0) {
      setReceivedINR(String(Math.round(numAmt * numRate)));
    }
  };

  const handleRealizedINRChange = (inrStr: string) => {
    setReceivedINR(inrStr);
    const numInr = Number(inrStr);
    const numAmt = Number(disposedAmount);
    if (!Number.isNaN(numInr) && numInr > 0 && !Number.isNaN(numAmt) && numAmt > 0) {
      setP2pRate((numInr / numAmt).toFixed(2));
    }
  };

  const syncDisposedFromHops = (hops: HopDraft[]) => {
    if (hops.length === 0) {
      setDisposedAsset(receivedAsset);
      setDisposedAmount(receivedAmount);
      const r = Number(p2pRate || 0);
      if (r > 0 && receivedAmount) {
        setReceivedINR(String(Math.round(Number(receivedAmount) * r)));
      }
      return;
    }
    const last = hops[hops.length - 1];
    if (last.toAsset) setDisposedAsset(last.toAsset);
    if (last.toAmount !== "") {
      setDisposedAmount(last.toAmount);
      const r = Number(p2pRate || 0);
      if (r > 0) {
        setReceivedINR(String(Math.round(Number(last.toAmount) * r)));
      }
    }
  };

  const addHop = (hopType: "SWAP" | "TRANSFER") => {
    const prev = settlementHops[settlementHops.length - 1];
    const fromAsset = prev ? prev.toAsset || receivedAsset : receivedAsset;
    const fromAmount = prev ? prev.toAmount || receivedAmount : receivedAmount;
    const numFrom = Number(fromAmount || 0);
    const nextHop: HopDraft =
      hopType === "TRANSFER"
        ? {
            hopType: "TRANSFER",
            platform: "Wallet / Binance → Indian Exchange",
            fromAsset,
            fromAmount,
            toAsset: fromAsset,
            toAmount: numFrom > 1 ? String(Number((numFrom - 1).toFixed(6))) : fromAmount,
            feeAmount: numFrom > 1 ? "1" : "0",
            feeAsset: fromAsset,
            txId: "",
          }
        : {
            hopType: "SWAP",
            platform: "Binance Spot",
            fromAsset,
            fromAmount,
            toAsset: "USDT",
            toAmount: disposedAmount || fromAmount,
            feeAmount: "0",
            feeAsset: "USDT",
            txId: "",
          };
    const nextHops = [...settlementHops, nextHop];
    setSettlementHops(nextHops);
    setHasSwap(true);
    syncDisposedFromHops(nextHops);
  };

  const updateHop = (idx: number, patch: Partial<HopDraft>) => {
    const nextHops = settlementHops.map((h, i) => {
      if (i !== idx) return h;
      const updated = { ...h, ...patch };
      if (
        updated.hopType === "TRANSFER" &&
        (patch.feeAmount !== undefined || patch.fromAmount !== undefined) &&
        patch.toAmount === undefined
      ) {
        const net = Math.max(0, Number(updated.fromAmount || 0) - Number(updated.feeAmount || 0));
        updated.toAmount = String(Number(net.toFixed(6)));
      }
      return updated;
    });
    setSettlementHops(nextHops);
    if (idx === nextHops.length - 1) {
      syncDisposedFromHops(nextHops);
    }
  };

  const removeHop = (idx: number) => {
    const nextHops = settlementHops.filter((_, i) => i !== idx);
    setSettlementHops(nextHops);
    if (nextHops.length === 0) setHasSwap(false);
    syncDisposedFromHops(nextHops);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const resolvedBank =
        conversionMode === "CASH"
          ? "Cash in Hand"
          : bankAccount === "__CUSTOM__"
          ? customBankAccount || "Custom Bank Account"
          : bankAccount;

      const normalizedHops: SettlementHop[] = settlementHops.map((h) => ({
        hopType: h.hopType,
        platform: h.platform,
        fromAsset: h.fromAsset.toUpperCase(),
        fromAmount: Number(h.fromAmount || 0),
        toAsset: h.toAsset.toUpperCase(),
        toAmount: Number(h.toAmount || 0),
        feeAmount: Number(h.feeAmount || 0),
        feeAsset: h.feeAsset.toUpperCase(),
        txId: h.txId,
      }));
      const totalHopFee = normalizedHops.reduce((s, h) => s + (h.feeAmount || 0), 0);
      const firstHopFeeAsset = normalizedHops.find((h) => h.feeAmount > 0)?.feeAsset || "";

      const payload = {
        paymentIds: editingConversion ? undefined : selectedIds,
        receivedAsset: receivedAsset || disposedAsset,
        receivedAmount: Number(receivedAmount || disposedAmount || 0),
        swapPlatform:
          normalizedHops.length > 0
            ? normalizedHops.map((h) => h.platform).filter(Boolean).join(" → ")
            : hasSwap
            ? swapPlatform
            : "",
        swapTxHash:
          normalizedHops.length > 0
            ? normalizedHops.map((h) => h.txId).filter(Boolean).join(", ")
            : hasSwap
            ? swapTxHash
            : "",
        networkFeeCrypto:
          normalizedHops.length > 0 ? Number(totalHopFee.toFixed(6)) : Number(networkFeeCrypto || 0),
        networkFeeAsset:
          normalizedHops.length > 0
            ? firstHopFeeAsset
            : Number(networkFeeCrypto || 0) > 0
            ? networkFeeAsset || disposedAsset
            : "",
        settlementHops: normalizedHops,
        disposedAsset,
        disposedAmount: Number(disposedAmount),
        disposedDate: bankCreditDate,
        receivedINR: Number(receivedINR),
        conversionMode,
        platform:
          conversionMode === "CASH" && platform === "Binance P2P"
            ? "Cash / OTC Settlement"
            : platform,
        orderId,
        buyerSellerReference,
        bankAccount: resolvedBank,
        bankUTR:
          payoutStatus !== "RECONCILED"
            ? bankUTR.trim()
            : conversionMode === "CASH" && !bankUTR.trim()
            ? `CASH-${Date.now().toString().slice(-6)}`
            : bankUTR,
        bankCreditDate: payoutStatus === "RECONCILED" ? bankCreditDate : "",
        status: payoutStatus,
        exchangeFeeINR: Number(exchangeFeeINR || 0),
        notes,
      };

      const res = await fetch(
        editingConversion
          ? `/api/admin/billing/conversions/${editingConversion._id}`
          : "/api/admin/billing/conversions",
        {
          method: editingConversion ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        setSelectedIds([]);
        onRefresh();
      } else {
        alert(data.error || "Failed to save reconciliation");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = async (conv: ConversionRecord) => {
    if (
      !confirm(
        `Roll back reconciliation for ${conv.invoiceNumber} (UTR: ${conv.bankUTR})? Linked invoices will return to Pending Reconciliation.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/billing/conversions/${conv._id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.success) onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Pending Queue */}
      <div className="rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Pending Bank / UTR Reconciliation ({pendingPayments.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select one or more crypto receipts to batch-reconcile against a
              single P2P bank credit or cash settlement.
            </p>
          </div>
          {selectedIds.length > 0 && (
            <button
              onClick={() => openBatchReconcile(selectedIds)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Reconcile Selected ({selectedIds.length})
            </button>
          )}
        </div>

        {pendingPayments.length === 0 ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-800">
              Zero pending receipts
            </p>
            <p className="text-xs text-slate-500 mt-1">
              All logged crypto payments have verified bank UTR or cash
              entries.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingPayments.map((p) => {
              const checked = selectedIds.includes(p._id);
              return (
                <div
                  key={p._id}
                  className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    checked ? "bg-blue-50/50" : "hover:bg-slate-50/70"
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelection(p._id)}
                      className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {p.invoiceNumber}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                          {p.amountCrypto} {p.asset}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        Received {p.transactionDate} · Receipt valuation: ₹
                        {Math.round(p.fiatValueINRAtReceipt).toLocaleString()}
                      </p>
                    </div>
                  </label>
                  <button
                    onClick={() => openBatchReconcile([p._id])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 self-end sm:self-center"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    Reconcile
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Bank UTR & Cash Matches */}
      <div className="rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">
            Completed Bank / Cash Settlements ({conversions.length})
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Historical off-ramp audit trail linked to bank UTRs.
          </p>
        </div>

        {conversions.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No bank/cash reconciliations logged yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {conversions.map((c) => {
              const hops = c.settlementHops || [];
              const hasLegacySwap =
                hops.length === 0 &&
                ((c.receivedAsset && c.receivedAsset !== c.disposedAsset) ||
                  Boolean(c.swapPlatform) ||
                  Number(c.networkFeeCrypto || 0) > 0);
              return (
                <div key={c._id} className="p-5 hover:bg-slate-50/40 transition-colors">
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {c.invoiceNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${
                            !c.status || c.status === "RECONCILED"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : c.status === "PROCESSING"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : c.status === "ON_HOLD"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {(c.status || "RECONCILED").replace("_", " ")}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {!c.status || c.status === "RECONCILED"
                            ? `Credited ${c.bankCreditDate}`
                            : "Awaiting bank credit"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {c.status && c.status !== "RECONCILED" && (
                        <button
                          onClick={() => openEditConversion(c, "RECONCILED")}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors"
                        >
                          Confirm Bank Credit
                        </button>
                      )}
                      <div className="text-right">
                        <div className="text-sm font-bold text-emerald-700 tabular-nums">
                          ₹{c.receivedINR.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {c.bankUTR ? `UTR: ${c.bankUTR}` : "UTR pending"}
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1 border-l border-slate-200 pl-3">
                        <button
                          onClick={() => openEditConversion(c)}
                          title="Edit Settlement"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRollback(c)}
                          title="Roll Back Settlement"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Vertical Timeline Tree */}
                  <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                    {/* Root Node: Client Receipt */}
                    <div className="relative flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="absolute -left-6 top-0.5 w-[18px] h-[18px] rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white">
                        1
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-800">Client Receipt</span>
                        <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {c.receivedAmount ?? c.disposedAmount} {c.receivedAsset || c.disposedAsset}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">Acquired {c.acquiredDate}</span>
                    </div>

                    {/* Dynamic Intermediate Hops */}
                    {hops.map((h, idx) => (
                      <div
                        key={idx}
                        className="relative flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50/80 border border-slate-200/70 rounded-lg px-3 py-2"
                      >
                        <span className="absolute -left-6 top-2.5 w-[18px] h-[18px] rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white">
                          {idx + 2}
                        </span>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900">
                              {h.hopType === "SWAP" ? "Swap / Trade" : "Exchange Transfer"}
                            </span>
                            {h.platform && (
                              <span className="text-[11px] text-slate-500">({h.platform})</span>
                            )}
                            <span className="font-mono text-slate-800">
                              {h.fromAmount} {h.fromAsset} →{" "}
                              <span className="font-semibold">{h.toAmount} {h.toAsset}</span>
                            </span>
                          </div>
                          {h.txId && (
                            <div className="font-mono text-[10px] text-slate-500">
                              Tx / Order: {h.txId}
                            </div>
                          )}
                        </div>
                        {Number(h.feeAmount || 0) > 0 && (
                          <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            Fee: {h.feeAmount} {h.feeAsset}
                          </span>
                        )}
                      </div>
                    ))}

                    {/* Legacy Single Swap fallback if older record */}
                    {hasLegacySwap && (
                      <div className="relative flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50/80 border border-slate-200/70 rounded-lg px-3 py-2">
                        <span className="absolute -left-6 top-2.5 w-[18px] h-[18px] rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white">
                          2
                        </span>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900">Swap / Transfer</span>
                            {c.swapPlatform && (
                              <span className="text-[11px] text-slate-500">({c.swapPlatform})</span>
                            )}
                            <span className="font-mono text-slate-800">
                              {c.receivedAmount} {c.receivedAsset} → {c.disposedAmount} {c.disposedAsset}
                            </span>
                          </div>
                          {c.swapTxHash && (
                            <div className="font-mono text-[10px] text-slate-500">
                              Tx / Order: {c.swapTxHash}
                            </div>
                          )}
                        </div>
                        {Number(c.networkFeeCrypto || 0) > 0 && (
                          <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            Fee: {c.networkFeeCrypto} {c.networkFeeAsset || c.disposedAsset}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Final Leaf Node: INR Off-Ramp & Bank Credit */}
                    <div
                      className={`relative flex flex-wrap items-center justify-between gap-2 text-xs rounded-lg px-3 py-2 border ${
                        !c.status || c.status === "RECONCILED"
                          ? "bg-emerald-50/50 border-emerald-200/70"
                          : "bg-amber-50/60 border-amber-200/80"
                      }`}
                    >
                      <span
                        className={`absolute -left-6 top-2.5 w-[18px] h-[18px] rounded-full text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white ${
                          !c.status || c.status === "RECONCILED"
                            ? "bg-emerald-600"
                            : "bg-amber-500"
                        }`}
                      >
                        {!c.status || c.status === "RECONCILED" ? "✓" : "…"}
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                          {c.conversionMode === "CASH" ? (
                            <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Landmark className="w-3.5 h-3.5 text-blue-600" />
                          )}
                          {c.platform} → {c.bankAccount}
                        </span>
                        <span className="font-mono text-emerald-800 font-semibold">
                          {c.disposedAmount} {c.disposedAsset} → ₹{c.receivedINR.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {Number(c.exchangeFeeINR || 0) > 0 && (
                          <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            Fee/TDS: ₹{Number(c.exchangeFeeINR).toLocaleString()}
                          </span>
                        )}
                        {c.orderId && (
                          <span className="font-mono text-[10px] text-slate-500">
                            Order: {c.orderId}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="text-base font-semibold text-slate-900">
                {editingConversion
                  ? "Edit Bank / Cash Reconciliation"
                  : `Reconcile ${selectedIds.length} Crypto Receipt${
                      selectedIds.length > 1 ? "s" : ""
                    }`}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {/* Mode Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => setConversionMode("BANK_TRANSFER")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                    conversionMode === "BANK_TRANSFER"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Landmark className="w-3.5 h-3.5" />
                  Bank Transfer / P2P
                </button>
                <button
                  type="button"
                  onClick={() => setConversionMode("CASH")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                    conversionMode === "CASH"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  Cash Settlement
                </button>
              </div>

              {/* Multi-Step Settlement Trail (Swap & Exchange Transfer Hops) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      Intermediate Steps Before INR Sale (Swap / Transfer Hops)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Original receipt:{" "}
                      <span className="font-mono font-medium text-slate-700">
                        {receivedAmount || disposedAmount} {receivedAsset}
                      </span>{" "}
                      → Final asset sold:{" "}
                      <span className="font-mono font-semibold text-slate-900">
                        {disposedAmount || "0"} {disposedAsset}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => addHop("SWAP")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700"
                    >
                      <Plus className="w-3 h-3" />
                      Swap Step
                    </button>
                    <button
                      type="button"
                      onClick={() => addHop("TRANSFER")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700"
                    >
                      <Plus className="w-3 h-3" />
                      Transfer Step
                    </button>
                  </div>
                </div>

                {settlementHops.length === 0 ? (
                  <div className="text-[11px] text-slate-500 bg-white border border-dashed border-slate-200 rounded-lg p-2.5">
                    No intermediate steps added (direct sale, e.g. Binance P2P). Click{" "}
                    <span className="font-semibold text-slate-700">+ Transfer Step</span> if you sent USDT to an Indian exchange with a network fee, or{" "}
                    <span className="font-semibold text-slate-700">+ Swap Step</span> if you sold another coin to USDT first.
                  </div>
                ) : (
                  <div className="relative pl-5 space-y-2.5 before:content-[''] before:absolute before:left-[7px] before:top-3 before:bottom-3 before:w-px before:bg-slate-200">
                    {settlementHops.map((hop, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-lg border border-slate-200 bg-white p-3 space-y-2.5"
                      >
                        <span className="absolute -left-5 top-3.5 w-[15px] h-[15px] rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-slate-50">
                          {idx + 1}
                        </span>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <select
                              value={hop.hopType}
                              onChange={(e) =>
                                updateHop(idx, {
                                  hopType: e.target.value as "SWAP" | "TRANSFER",
                                })
                              }
                              className="text-xs font-semibold text-slate-800 bg-transparent border border-slate-200 rounded-md px-2 py-0.5"
                            >
                              <option value="SWAP">Swap / Trade (e.g. TRX → USDT)</option>
                              <option value="TRANSFER">Transfer to Exchange / Wallet</option>
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeHop(idx)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Remove step"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                              Platform / Route
                            </label>
                            <input
                              type="text"
                              value={hop.platform}
                              onChange={(e) => updateHop(idx, { platform: e.target.value })}
                              placeholder={
                                hop.hopType === "SWAP"
                                  ? "Binance Spot"
                                  : "Binance → WazirX (TRC20)"
                              }
                              className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-200 bg-white text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                              Transaction / Order ID
                            </label>
                            <input
                              type="text"
                              value={hop.txId}
                              onChange={(e) => updateHop(idx, { txId: e.target.value })}
                              placeholder="Tx hash or Binance order ID"
                              className="w-full px-2.5 py-1.5 text-xs font-mono rounded-md border border-slate-200 bg-white text-slate-900"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div>
                            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                              From ({hop.fromAsset || "Asset"})
                            </label>
                            <input
                              type="number"
                              step="any"
                              value={hop.fromAmount}
                              onChange={(e) => updateHop(idx, { fromAmount: e.target.value })}
                              className="w-full px-2 py-1 text-xs font-mono rounded-md border border-slate-200 bg-white text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                              Network / Trade Fee
                            </label>
                            <div className="flex gap-1">
                              <input
                                type="number"
                                step="any"
                                min="0"
                                value={hop.feeAmount}
                                onChange={(e) => updateHop(idx, { feeAmount: e.target.value })}
                                className="w-full px-2 py-1 text-xs font-mono rounded-md border border-slate-200 bg-white text-slate-900"
                              />
                              <input
                                type="text"
                                value={hop.feeAsset}
                                onChange={(e) =>
                                  updateHop(idx, { feeAsset: e.target.value.toUpperCase() })
                                }
                                className="w-14 px-1.5 py-1 text-[11px] font-mono rounded-md border border-slate-200 bg-white text-slate-900"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                              To Asset
                            </label>
                            <input
                              type="text"
                              value={hop.toAsset}
                              onChange={(e) =>
                                updateHop(idx, { toAsset: e.target.value.toUpperCase() })
                              }
                              className="w-full px-2 py-1 text-xs font-mono rounded-md border border-slate-200 bg-white text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                              Net Received ({hop.toAsset || "USDT"})
                            </label>
                            <input
                              type="number"
                              step="any"
                              value={hop.toAmount}
                              onChange={(e) => updateHop(idx, { toAmount: e.target.value })}
                              className="w-full px-2 py-1 text-xs font-mono font-semibold rounded-md border border-slate-200 bg-white text-slate-900"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Disposed Amount ({disposedAsset})
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={disposedAmount}
                    onChange={(e) =>
                      handleAmountOrRateChange(e.target.value, p2pRate)
                    }
                    className="w-full px-3 py-2 text-sm tabular-nums rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Effective Rate (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={p2pRate}
                    onChange={(e) =>
                      handleAmountOrRateChange(disposedAmount, e.target.value)
                    }
                    className="w-full px-3 py-2 text-sm tabular-nums rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Realized INR (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={receivedINR}
                    onChange={(e) => handleRealizedINRChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-semibold tabular-nums rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
              </div>

              {/* Bank Payout Status */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Bank Payout Status
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 rounded-xl bg-slate-100">
                  {(
                    [
                      { id: "RECONCILED", label: "Credited (Have UTR)" },
                      { id: "PROCESSING", label: "Processing" },
                      { id: "PENDING", label: "Pending" },
                      { id: "ON_HOLD", label: "On Hold" },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setPayoutStatus(st.id);
                        if (st.id === "RECONCILED" && !bankCreditDate) {
                          setBankCreditDate(new Date().toISOString().split("T")[0]);
                        }
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all ${
                        payoutStatus === st.id
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
                {payoutStatus !== "RECONCILED" && (
                  <p className="mt-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    Saved as <strong>{payoutStatus.replace("_", " ")}</strong> — Bank UTR &amp; Credit Date will be asked once you click <strong>Confirm Bank Credit</strong> after INR arrives.
                  </p>
                )}
              </div>

              {conversionMode === "BANK_TRANSFER" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Destination Bank Account
                    </label>
                    <select
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900"
                    >
                      {savedBanks.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                      <option value="__CUSTOM__">Other Custom Account...</option>
                    </select>
                  </div>
                  {bankAccount === "__CUSTOM__" && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Custom Bank Name
                      </label>
                      <input
                        type="text"
                        required
                        value={customBankAccount}
                        onChange={(e) => setCustomBankAccount(e.target.value)}
                        placeholder="e.g. ICICI Business"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900"
                      />
                    </div>
                  )}
                  {payoutStatus === "RECONCILED" && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Bank UTR / IMPS Reference
                      </label>
                      <input
                        type="text"
                        required
                        value={bankUTR}
                        onChange={(e) => setBankUTR(e.target.value)}
                        placeholder="e.g. 421908112233"
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 bg-white text-slate-900"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Platform / Channel
                  </label>
                  <input
                    type="text"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    placeholder="Binance P2P, CoinDCX, OTC..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
                {payoutStatus === "RECONCILED" && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Credit / Settlement Date
                    </label>
                    <input
                      type="date"
                      required
                      value={bankCreditDate}
                      onChange={(e) => setBankCreditDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    P2P Order ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Exchange / TDS Fee (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={exchangeFeeINR}
                    onChange={(e) => setExchangeFeeINR(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Counterparty Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={buyerSellerReference}
                    onChange={(e) => setBuyerSellerReference(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {payoutStatus === "RECONCILED"
                    ? "Confirm Reconciliation"
                    : `Save as ${payoutStatus.replace("_", " ")}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
