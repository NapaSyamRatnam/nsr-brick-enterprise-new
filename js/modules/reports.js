/**
 * 🧱 NSR BRICK ENTERPRISE - REPORTS & ANALYTICS MODULE
 */

class ReportsModule {
  init() {
    this.generateReport('SALES');
  }

  generateReport(type) {
    const container = document.getElementById('reportDisplayContainer');
    if (!container) return;

    if (type === 'SALES') {
      const orders = window.localStore.getItem('orders', []);
      const totalRev = orders.reduce((sum, o) => sum + o.totalAmount, 0);

      container.innerHTML = `
        <div class="card-header-flex">
          <h3>📊 Comprehensive Sales & Billing Report</h3>
          <button class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Print Report</button>
        </div>
        <div style="margin-bottom:1rem; font-size:0.9rem; color:#64748b;">
          Total Orders Analyzed: <strong>${orders.length}</strong> | Total Billing: <strong style="color:var(--primary-dark);">₹${totalRev.toLocaleString('en-IN')}</strong>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Amount (₹)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => `
              <tr>
                <td>${o.id}</td>
                <td>${o.customerName}</td>
                <td>${o.productName}</td>
                <td>${o.quantity.toLocaleString()}</td>
                <td>₹${o.totalAmount.toLocaleString('en-IN')}</td>
                <td>${o.status}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (type === 'PRODUCTION') {
      const production = window.localStore.getItem('production', []);
      container.innerHTML = `
        <div class="card-header-flex">
          <h3>🏭 Production Batch & Yield Quality Report</h3>
          <button class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Print Report</button>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>Batch Code</th>
              <th>Product</th>
              <th>Raw Clay (Tons)</th>
              <th>Moulded</th>
              <th>Damaged</th>
              <th>Good Yield</th>
              <th>Efficiency</th>
            </tr>
          </thead>
          <tbody>
            ${production.map(b => {
              const eff = Math.round((b.goodQty / b.mouldedQty) * 100);
              return `
                <tr>
                  <td>${b.batchCode}</td>
                  <td>${b.productName}</td>
                  <td>${b.rawClayTons}</td>
                  <td>${b.mouldedQty.toLocaleString()}</td>
                  <td style="color:#ef4444;">${b.damagedQty.toLocaleString()}</td>
                  <td style="color:#10b981; font-weight:700;">${b.goodQty.toLocaleString()}</td>
                  <td><strong style="color:${eff > 95 ? '#10b981' : '#f59e0b'};">${eff}%</strong></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } else if (type === 'FINANCIAL') {
      const customers = window.localStore.getItem('customers', []);
      const totalDues = customers.reduce((s, c) => s + c.outstandingBalance, 0);

      container.innerHTML = `
        <div class="card-header-flex">
          <h3>💰 Customer Outstanding Accounts Receivable</h3>
          <button class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Print Report</button>
        </div>
        <div style="margin-bottom:1rem; font-size:0.9rem; color:#64748b;">
          Total Outstanding Receivables Across Accounts: <strong style="color:#ef4444;">₹${totalDues.toLocaleString('en-IN')}</strong>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Category</th>
              <th>Phone</th>
              <th>Total Billing</th>
              <th>Outstanding Balance (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${customers.map(c => `
              <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.category}</td>
                <td>${c.phone}</td>
                <td>₹${c.totalSpent.toLocaleString('en-IN')}</td>
                <td style="color:${c.outstandingBalance > 0 ? '#ef4444' : '#10b981'}; font-weight:700;">₹${c.outstandingBalance.toLocaleString('en-IN')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
  }
}

window.reportsModule = new ReportsModule();
