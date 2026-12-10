import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import dbConnect from "@/lib/db";
import Payment from "@/models/Payment";
import Invoice from "@/models/Invoice";
import AuditLog from "@/models/AuditLog";
import { recalculateInvoicePaymentState } from "@/lib/billingSync";

interface AllocationInput {
  invoiceId: string;
  appliedAmount: number;
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();

    const allocations: AllocationInput[] = Array.isArray(body.allocations)
      ? body.allocations.filter((a: any) => a?.invoiceId && Number(a.appliedAmount) > 0)
      : [];

    if (allocations.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one invoice allocation > 0 is required" },
        { status: 400 }
      );
    }

    const totalApplied = allocations.reduce((sum, a) => sum + Number(a.appliedAmount), 0);
    if (totalApplied <= 0) {
      return NextResponse.json(
        { success: false, error: "Total allocated amount must be greater than 0" },
        { status: 400 }
      );
    }

    const totalAmountCrypto = Number(body.amountCrypto) || totalApplied;
    const rateINRAtReceipt = Number(body.rateINRAtReceipt) || 0;
    const totalFiatINR = body.fiatValueINRAtReceipt
      ? Number(body.fiatValueINRAtReceipt)
      : rateINRAtReceipt * totalAmountCrypto;

    const invoiceIds = allocations.map((a) => a.invoiceId);
    const invoices = await Invoice.find({ _id: { $in: invoiceIds } });
    const invoiceMap = new Map(invoices.map((inv) => [inv._id.toString(), inv]));

    for (const alloc of allocations) {
      if (!invoiceMap.has(alloc.invoiceId)) {
        return NextResponse.json(
          { success: false, error: `Invoice ${alloc.invoiceId} not found` },
          { status: 404 }
        );
      }
    }

    const batchGroupId = `BATCH-${Date.now()}`;
    const createdPayments = [];
    let remainingCrypto = totalAmountCrypto;
    let remainingINR = totalFiatINR;

    for (let i = 0; i < allocations.length; i++) {
      const alloc = allocations[i];
      const inv = invoiceMap.get(alloc.invoiceId)!;
      const isLast = i === allocations.length - 1;
      const ratio = Number(alloc.appliedAmount) / totalApplied;

      const splitCrypto = isLast
        ? Number(remainingCrypto.toFixed(6))
        : Number((totalAmountCrypto * ratio).toFixed(6));
      const splitINR = isLast
        ? Number(remainingINR.toFixed(2))
        : Number((totalFiatINR * ratio).toFixed(2));

      remainingCrypto -= splitCrypto;
      remainingINR -= splitINR;

      const payment = await Payment.create({
        invoiceId: inv._id,
        invoiceNumber: inv.invoiceNumber,
        paymentMethod: body.paymentMethod || "crypto",
        asset: body.asset || "USDT",
        network: body.network || "TRC20",
        amountCrypto: splitCrypto,
        transactionDate: body.transactionDate || new Date().toISOString().split("T")[0],
        txHash: body.txHash || "",
        blockchainExplorerUrl: body.blockchainExplorerUrl || "",
        rateINRAtReceipt,
        fiatValueINRAtReceipt: splitINR,
        appliedAmount: Number(Number(alloc.appliedAmount).toFixed(2)),
        rateSource: body.rateSource || "Binance Spot / Market Rate",
        payerWallet: body.payerWallet || "",
        recipientWallet: body.recipientWallet || "",
        batchGroupId,
        notes: body.notes
          ? `${body.notes} (Batch ${batchGroupId})`
          : `Batch allocation ${batchGroupId}`,
      });

      createdPayments.push(payment);
    }

    const updatedInvoices = await Promise.all(
      allocations.map((a) => recalculateInvoicePaymentState(a.invoiceId))
    );

    const summaryList = allocations
      .map((a) => `${invoiceMap.get(a.invoiceId)!.invoiceNumber}: ${Number(a.appliedAmount).toFixed(2)}`)
      .join(", ");

    await AuditLog.create({
      action: "BATCH_PAYMENT_RECORDED",
      entityType: "Payment",
      entityId: batchGroupId,
      summary: `Allocated ${body.asset || "USDT"} ${totalAmountCrypto} across ${allocations.length} invoices [${summaryList}]`,
    });

    return NextResponse.json(
      {
        success: true,
        batchGroupId,
        data: createdPayments,
        invoices: updatedInvoices,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
