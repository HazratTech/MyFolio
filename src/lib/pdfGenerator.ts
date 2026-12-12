import CryptoJS from "crypto-js";

export function generateInvoiceHTML(invoice: any, profile: any, client: any): string {
  const items = invoice.items || [];
  const currency = invoice.currency || "USD";
  const totalAmount = Number(invoice.totalAmount || 0);
  const paidAmount = Number(invoice.paidAmount || 0);
  const balanceDue = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));
  const isPartiallyPaid = paidAmount > 0 && balanceDue > 0.01;
  const isPaid = invoice.status === "PAID" || (totalAmount > 0 && balanceDue <= 0.01);

  const statusLabel = isPaid
    ? "PAID"
    : isPartiallyPaid
    ? "PARTIALLY PAID"
    : invoice.status || "ISSUED";
  const statusColors = isPaid
    ? { bg: "#ecfdf5", text: "#047857", border: "#a7f3d0" }
    : isPartiallyPaid
    ? { bg: "#fffbeb", text: "#b45309", border: "#fde68a" }
    : { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" };

  const supplierLocation = [
    profile?.address,
    profile?.city,
    profile?.state,
    profile?.zipCode,
    profile?.country || "India",
  ]
    .filter(Boolean)
    .join(", ");

  const clientCountry = client?.country || invoice.clientCountry || "International";
  const placeOfSupply = invoice.isExport
    ? `Outside India (${clientCountry})`
    : profile?.state || "India";

  const hasGstin = Boolean(profile?.gstin && String(profile.gstin).trim().length > 0);

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 820px; margin: 0 auto; padding: 36px 40px; color: #0f172a; background: #ffffff; line-height: 1.45;">
      <!-- Top Brand Bar -->
      <div style="height: 5px; background: linear-gradient(90deg, #0f172a 0%, #2563eb 100%); border-radius: 4px; margin-bottom: 26px;"></div>

      <!-- Header: Supplier & Invoice Meta -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        <tr>
          <td style="vertical-align: top; width: 58%;">
            <div style="font-size: 22px; font-weight: 800; color: #0f172a; letter-spacing: -0.4px;">
              ${profile?.tradeName || "RelayWorks"}
            </div>
            ${profile?.legalName && profile.legalName !== profile.tradeName
              ? `<div style="margin-top: 2px; font-size: 12px; font-weight: 600; color: #334155;">${profile.legalName}</div>`
              : ""}
            ${supplierLocation
              ? `<div style="margin-top: 6px; font-size: 11.5px; color: #64748b; max-width: 340px;">${supplierLocation}</div>`
              : ""}
            <div style="margin-top: 8px; font-size: 11px; color: #475569;">
              ${profile?.email ? `<span>${profile.email}</span>` : ""}
              ${profile?.email && profile?.phone ? ` <span style="color:#cbd5e1;">|</span> ` : ""}
              ${profile?.phone ? `<span>${profile.phone}</span>` : ""}
            </div>
            <div style="margin-top: 6px; font-size: 11px; color: #334155;">
              ${profile?.pan ? `<span style="display:inline-block; margin-right: 12px;"><strong>PAN:</strong> <span style="font-family: monospace;">${profile.pan}</span></span>` : ""}
              ${hasGstin ? `<span><strong>GSTIN:</strong> <span style="font-family: monospace;">${profile.gstin}</span></span>` : `<span style="color:#64748b;">Unregistered Export Service Provider (Non-GST)</span>`}
            </div>
          </td>
          <td style="vertical-align: top; text-align: right; width: 42%;">
            <div style="display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.6px; background: ${statusColors.bg}; color: ${statusColors.text}; border: 1px solid ${statusColors.border}; margin-bottom: 8px;">
              ${statusLabel}
            </div>
            <div style="font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: 0.4px; line-height: 1.1;">
              ${invoice.isExport ? "EXPORT INVOICE" : "TAX INVOICE"}
            </div>
            <div style="margin-top: 6px; font-size: 14px; font-weight: 700; color: #2563eb; font-family: monospace;">
              # ${invoice.invoiceNumber}
            </div>
            <table style="margin-left: auto; margin-top: 10px; border-collapse: collapse; font-size: 11.5px;">
              <tr>
                <td style="padding: 2px 10px 2px 0; color: #64748b; text-align: right;">Issue Date:</td>
                <td style="padding: 2px 0; color: #0f172a; font-weight: 600; text-align: right;">${invoice.issueDate}</td>
              </tr>
              <tr>
                <td style="padding: 2px 10px 2px 0; color: #64748b; text-align: right;">Due Date:</td>
                <td style="padding: 2px 0; color: #0f172a; font-weight: 600; text-align: right;">${invoice.dueDate}</td>
              </tr>
              <tr>
                <td style="padding: 2px 10px 2px 0; color: #64748b; text-align: right;">Currency:</td>
                <td style="padding: 2px 0; color: #0f172a; font-weight: 600; text-align: right;">${currency}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- Two-Column Bill To & Supply Metadata -->
      <table style="width: 100%; border-collapse: separate; border-spacing: 12px 0; margin: 0 -12px 20px -12px;">
        <tr>
          <td style="width: 58%; vertical-align: top; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px;">
            <div style="font-size: 9.5px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.8px; margin-bottom: 5px;">
              Billed To
            </div>
            <div style="font-size: 14.5px; font-weight: 700; color: #0f172a;">
              ${client?.legalName || invoice.clientName}
            </div>
            ${client?.address ? `<div style="margin-top: 3px; font-size: 12px; color: #475569;">${[client.address, client.stateProvince, client.zipCode].filter(Boolean).join(", ")}</div>` : ""}
            <div style="margin-top: 4px; font-size: 12px; color: #334155;">
              Country: <strong>${clientCountry}</strong>
            </div>
            ${client?.email ? `<div style="margin-top: 2px; font-size: 11px; color: #64748b;">${client.email}</div>` : ""}
            ${client?.taxId ? `<div style="margin-top: 2px; font-size: 11px; color: #64748b;">Client Tax / VAT ID: <span style="font-family: monospace;">${client.taxId}</span></div>` : ""}
          </td>
          <td style="width: 42%; vertical-align: top; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px;">
            <div style="font-size: 9.5px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.8px; margin-bottom: 5px;">
              Supply &amp; Compliance Details
            </div>
            <div style="font-size: 11.5px; color: #334155; margin-bottom: 4px;">
              <strong>Place of Supply:</strong> ${placeOfSupply}
            </div>
            <div style="font-size: 11.5px; color: #334155; margin-bottom: 4px;">
              <strong>Service Code (SAC):</strong> <span style="font-family: monospace;">${items[0]?.sacHsnCode || "998314"}</span>
            </div>
            <div style="font-size: 11.5px; color: #334155;">
              <strong>Supply Type:</strong> ${invoice.isExport ? "Export of IT / Software Services" : "Domestic Services"}
            </div>
          </td>
        </tr>
      </table>

      ${invoice.isExport ? `
        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-left: 4px solid #2563eb; padding: 10px 14px; margin-bottom: 20px; border-radius: 6px;">
          <div style="font-size: 10px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.5px;">
            ${hasGstin ? "Export Under LUT / Bond Declaration" : "Export Service Declaration"}
          </div>
          <div style="margin-top: 2px; font-size: 11px; color: #1e3a8a;">
            ${hasGstin
              ? "SUPPLY MEANT FOR EXPORT UNDER BOND OR LETTER OF UNDERTAKING (LUT) WITHOUT PAYMENT OF IGST."
              : "EXPORT OF INFORMATION TECHNOLOGY & SOFTWARE SERVICES TO A RECIPIENT OUTSIDE INDIA."}
          </div>
        </div>
      ` : ""}

      <!-- Line Items Table -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 22px; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <thead>
          <tr style="background: #0f172a; color: #ffffff;">
            <th style="padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.3px;">Service Description</th>
            <th style="padding: 10px 10px; text-align: center; font-size: 11px; font-weight: 600;">SAC</th>
            <th style="padding: 10px 10px; text-align: right; font-size: 11px; font-weight: 600;">Qty</th>
            <th style="padding: 10px 12px; text-align: right; font-size: 11px; font-weight: 600;">Rate (${currency})</th>
            <th style="padding: 10px 12px; text-align: right; font-size: 11px; font-weight: 600;">Amount (${currency})</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((item: any, idx: number) => `
            <tr style="border-bottom: 1px solid #e2e8f0; background: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
              <td style="padding: 11px 12px; font-size: 12.5px; color: #0f172a; font-weight: 500;">${item.description}</td>
              <td style="padding: 11px 10px; font-size: 11.5px; font-family: monospace; color: #64748b; text-align: center;">${item.sacHsnCode || "998314"}</td>
              <td style="padding: 11px 10px; font-size: 12.5px; color: #334155; text-align: right;">${item.quantity}</td>
              <td style="padding: 11px 12px; font-size: 12.5px; color: #334155; text-align: right;">${currency} ${Number(item.rate).toLocaleString()}</td>
              <td style="padding: 11px 12px; font-size: 12.5px; color: #0f172a; font-weight: 700; text-align: right;">${currency} ${Number(item.amount).toLocaleString()}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- Payment Info & Totals -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        <tr>
          <td style="width: 54%; vertical-align: top; padding-right: 24px;">
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px;">
              <div style="font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #334155; margin-bottom: 5px;">
                Payment Instructions &amp; Settlement
              </div>
              <div style="font-size: 11px; color: #475569; line-height: 1.5;">
                ${invoice.terms || "Payment accepted in USDT (TRC20/BEP20/ERC20), USDC, or international wire transfer."}
              </div>
              ${profile?.bankDetails?.bankName ? `
                <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e2e8f0; font-size: 10.5px; color: #475569;">
                  <strong>Bank:</strong> ${profile.bankDetails.bankName}
                  ${profile.bankDetails.accountNumber ? ` · <strong>A/C:</strong> <span style="font-family: monospace;">${profile.bankDetails.accountNumber}</span>` : ""}
                  ${profile.bankDetails.ifscCode ? ` · <strong>IFSC:</strong> <span style="font-family: monospace;">${profile.bankDetails.ifscCode}</span>` : ""}
                  ${profile.bankDetails.swiftCode ? ` · <strong>SWIFT:</strong> <span style="font-family: monospace;">${profile.bankDetails.swiftCode}</span>` : ""}
                </div>
              ` : ""}
              ${invoice.notes ? `<div style="margin-top: 8px; font-size: 11px; color: #64748b;"><strong>Note:</strong> ${invoice.notes}</div>` : ""}
            </div>
          </td>
          <td style="width: 46%; vertical-align: top;">
            <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
              <tr>
                <td style="padding: 5px 0; color: #64748b;">Subtotal</td>
                <td style="padding: 5px 0; color: #0f172a; text-align: right; font-weight: 600;">${currency} ${Number(invoice.subtotal).toLocaleString()}</td>
              </tr>
              ${Number(invoice.discount || 0) > 0 ? `
                <tr>
                  <td style="padding: 5px 0; color: #dc2626;">Discount</td>
                  <td style="padding: 5px 0; color: #dc2626; text-align: right; font-weight: 600;">- ${currency} ${Number(invoice.discount).toLocaleString()}</td>
                </tr>
              ` : ""}
              <tr>
                <td style="padding: 5px 0; color: #64748b;">${invoice.isExport ? "IGST (0% Export)" : "Tax"}</td>
                <td style="padding: 5px 0; color: #0f172a; text-align: right; font-weight: 600;">${currency} 0.00</td>
              </tr>
              <tr style="border-top: 2px solid #0f172a;">
                <td style="padding: 9px 0; font-size: 14px; font-weight: 800; color: #0f172a;">Total Invoice Amount</td>
                <td style="padding: 9px 0; font-size: 17px; font-weight: 800; color: #2563eb; text-align: right;">${currency} ${totalAmount.toLocaleString()}</td>
              </tr>
              ${paidAmount > 0 ? `
                <tr>
                  <td style="padding: 4px 0; color: #047857; font-weight: 600;">Paid to Date</td>
                  <td style="padding: 4px 0; color: #047857; text-align: right; font-weight: 700;">- ${currency} ${paidAmount.toLocaleString()}</td>
                </tr>
                <tr style="border-top: 1px solid #cbd5e1;">
                  <td style="padding: 7px 0; font-size: 13.5px; font-weight: 800; color: ${balanceDue <= 0.01 ? "#047857" : "#b45309"};">
                    ${balanceDue <= 0.01 ? "Balance Due" : "Remaining Balance"}
                  </td>
                  <td style="padding: 7px 0; font-size: 15px; font-weight: 800; color: ${balanceDue <= 0.01 ? "#047857" : "#b45309"}; text-align: right;">
                    ${currency} ${balanceDue.toLocaleString()}
                  </td>
                </tr>
              ` : ""}
            </table>
          </td>
        </tr>
      </table>

      <!-- Signatory & Integrity Footer -->
      <table style="width: 100%; border-collapse: collapse; border-top: 1px solid #e2e8f0; padding-top: 14px; margin-top: 16px;">
        <tr>
          <td style="vertical-align: bottom; padding-top: 14px; font-size: 10px; color: #64748b;">
            <div>Digitally issued by <strong>${profile?.legalName || profile?.tradeName || "RelayWorks"}</strong>.</div>
            ${invoice.pdfHash ? `<div style="margin-top: 3px; font-family: monospace; color: #475569;">SHA-256 Integrity Seal: ${invoice.pdfHash}</div>` : ""}
          </td>
          <td style="vertical-align: bottom; text-align: right; padding-top: 14px;">
            <div style="font-size: 11px; font-weight: 700; color: #0f172a;">For ${profile?.tradeName || "RelayWorks"}</div>
            <div style="margin-top: 14px; font-size: 10px; color: #64748b; border-top: 1px solid #cbd5e1; display: inline-block; padding-top: 3px;">Authorized Signatory (Digitally Signed)</div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

export function computeSHA256(input: string): string {
  return CryptoJS.SHA256(input).toString(CryptoJS.enc.Hex);
}
