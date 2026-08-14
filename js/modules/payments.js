/**
 * 🧱 NSR BRICK ENTERPRISE - PAYMENTS & INVOICES MODULE
 */

class PaymentsModule {
  init() {
    this.renderPaymentsTable();
  }

  renderPaymentsTable() {
    const orders = window.localStore.getItem('orders', []);
    const container = document.getElementById('paymentsTableBody');
    if (!container) return;

    container.innerHTML = orders.map(o => `
      <tr>
        <td><strong>INV-2026-${o.id.split('-').pop()}</strong></td>
        <td>${o.customerName}</td>
        <td>₹${o.totalAmount.toLocaleString('en-IN')}</td>
        <td><span style="color:#10b981; font-weight:700;">₹${o.advancePaid.toLocaleString('en-IN')}</span></td>
        <td><span style="color:${o.remainingAmount > 0 ? '#ef4444' : '#10b981'}; font-weight:700;">₹${o.remainingAmount.toLocaleString('en-IN')}</span></td>
        <td><span class="badge-status badge-${o.paymentStatus === 'Paid' ? 'delivered' : 'pending'}">${o.paymentStatus}</span></td>
        <td>
          <div style="display:flex; gap:0.4rem;">
            <button class="btn btn-outline btn-sm" onclick="paymentsModule.openRecordPaymentModal('${o.id}')">
              💳 Record Payment
            </button>
            <button class="btn btn-secondary btn-sm" onclick="paymentsModule.openInvoiceModal('${o.id}')">
              🧾 Printable GST Invoice
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  openRecordPaymentModal(orderId) {
    const orders = window.localStore.getItem('orders', []);
    const o = orders.find(item => item.id === orderId);
    if (!o) return;

    document.getElementById('payModalOrderId').value = o.id;
    document.getElementById('payModalCustomer').textContent = o.customerName;
    document.getElementById('payModalDue').textContent = `₹${o.remainingAmount.toLocaleString('en-IN')}`;
    document.getElementById('payModalAmountInput').value = o.remainingAmount;

    const modal = document.getElementById('recordPaymentModal');
    if (modal) modal.classList.add('show');
  }

  recordPayment() {
    const orderId = document.getElementById('payModalOrderId').value;
    const paidAmt = parseFloat(document.getElementById('payModalAmountInput').value);
    const mode = document.getElementById('payModalModeSelect').value;

    const orders = window.localStore.getItem('orders', []);
    const o = orders.find(item => item.id === orderId);

    if (o) {
      o.advancePaid += paidAmt;
      o.remainingAmount = Math.max(0, o.totalAmount - o.advancePaid);
      o.paymentStatus = o.remainingAmount === 0 ? "Paid" : "Partial";

      window.localStore.setItem('orders', orders);

      // Update CRM record
      const customers = window.localStore.getItem('customers', []);
      const c = customers.find(cust => cust.phone === o.customerPhone);
      if (c) {
        c.outstandingBalance = Math.max(0, c.outstandingBalance - paidAmt);
        window.localStore.setItem('customers', customers);
      }

      window.notifService.showToast(`Payment of ₹${paidAmt.toLocaleString('en-IN')} recorded via ${mode}`, 'success');
      this.renderPaymentsTable();
      document.getElementById('recordPaymentModal').classList.remove('show');
    }
  }

  openInvoiceModal(orderId) {
    const orders = window.localStore.getItem('orders', []);
    const o = orders.find(item => item.id === orderId);
    if (!o) return;

    const gstAmount = Math.round(o.subtotal * 0.05); // 5% GST on bricks
    const grandTotal = o.subtotal + o.freightCost + gstAmount;

    const invoiceContent = document.getElementById('invoicePaperContent');
    if (invoiceContent) {
      invoiceContent.innerHTML = `
        <div class="invoice-header">
          <div>
            <h2 style="color:var(--primary); font-size:1.8rem;">🧱 NSR BRICK ENTERPRISE</h2>
            <div style="font-size:0.85rem; color:#64748b;">
              High Quality Kiln Bricks & Building Materials<br>
              NH-16 Bypass Highway, Industrial Zone, Nellore, AP<br>
              GSTIN: 37NSRBRICK1234F1Z9 | Phone: +91 98765 43210
            </div>
          </div>
          <div style="text-align:right;">
            <h3 style="color:var(--secondary-dark); font-size:1.4rem;">TAX INVOICE</h3>
            <div style="font-size:0.9rem; font-weight:700; color:var(--primary-dark);">INV-2026-${o.id.split('-').pop()}</div>
            <div style="font-size:0.85rem; color:#64748b;">Date: ${o.createdAt || '2026-08-14'}</div>
          </div>
        </div>

        <div class="invoice-details-grid">
          <div>
            <div style="font-size:0.8rem; font-weight:700; color:#94a3b8; text-transform:uppercase;">Billed To:</div>
            <strong style="font-size:1.1rem; color:var(--secondary-dark);">${o.customerName}</strong>
            <div style="font-size:0.9rem; color:#475569;">
              📍 ${o.deliveryLocation}<br>
              📱 Phone: ${o.customerPhone}
            </div>
          </div>
          <div>
            <div style="font-size:0.8rem; font-weight:700; color:#94a3b8; text-transform:uppercase;">Transport Details:</div>
            <div style="font-size:0.9rem; color:#475569;">
              🚛 Vehicle No: <strong>${o.assignedVehicle || 'AP-26-TA-8899'}</strong><br>
              📏 Distance: ${o.distanceKm} KM<br>
              📦 Dispatch Status: <strong>${o.status}</strong>
            </div>
          </div>
        </div>

        <table class="table" style="margin-bottom:1.5rem;">
          <thead>
            <tr>
              <th>Item Description</th>
              <th>HSN Code</th>
              <th>Qty (Pcs)</th>
              <th>Rate (₹)</th>
              <th style="text-align:right;">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>${o.productName}</strong><br><span style="font-size:0.8rem; color:#64748b;">Kiln-Fired Bricks</span></td>
              <td>69010010</td>
              <td>${o.quantity.toLocaleString()}</td>
              <td>₹${o.unitPrice.toFixed(2)}</td>
              <td style="text-align:right;">₹${o.subtotal.toLocaleString('en-IN')}</td>
            </tr>
          </tbody>
        </table>

        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:1.5rem;">
          <div style="max-width:300px; font-size:0.85rem; color:#64748b;">
            <strong>Terms & Conditions:</strong><br>
            1. Goods once sold will not be taken back.<br>
            2. Breakage allowance: Up to 1.5% standard.<br>
            3. Subject to Nellore jurisdiction.
          </div>

          <div style="width:280px; font-size:0.9rem;">
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span>Subtotal:</span>
              <strong>₹${o.subtotal.toLocaleString('en-IN')}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span>Freight Charge:</span>
              <strong>₹${o.freightCost.toLocaleString('en-IN')}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span>GST (5%):</span>
              <strong>₹${gstAmount.toLocaleString('en-IN')}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; border-top:2px solid var(--primary); padding-top:6px; font-size:1.1rem; font-weight:800; color:var(--primary-dark);">
              <span>Grand Total:</span>
              <span>₹${grandTotal.toLocaleString('en-IN')}</span>
            </div>
            <div style="display:flex; justify-content:space-between; margin-top:6px; font-size:0.85rem; color:#10b981;">
              <span>Paid Amount:</span>
              <strong>₹${o.advancePaid.toLocaleString('en-IN')}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-top:2px; font-size:0.85rem; color:#ef4444;">
              <span>Balance Due:</span>
              <strong>₹${(grandTotal - o.advancePaid).toLocaleString('en-IN')}</strong>
            </div>
          </div>
        </div>

        <div style="margin-top:3rem; display:flex; justify-content:space-between; align-items:flex-end;">
          <div style="text-align:center;">
            <div style="font-size:0.8rem; color:#94a3b8;">Receiver's Signature</div>
          </div>
          <div style="text-align:center;">
            <div style="font-weight:700; color:var(--secondary-dark); font-size:0.9rem;">For NSR BRICK ENTERPRISE</div>
            <div style="margin-top:2rem; font-size:0.8rem; color:#94a3b8;">Authorized Signatory</div>
          </div>
        </div>
      `;
    }

    const modal = document.getElementById('invoiceModal');
    if (modal) modal.classList.add('show');
  }

  printInvoice() {
    window.print();
  }
}

window.paymentsModule = new PaymentsModule();
