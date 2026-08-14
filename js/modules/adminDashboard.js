/**
 * 🧱 NSR BRICK ENTERPRISE - ADMIN DASHBOARD & CHARTS MODULE
 */

class AdminDashboardModule {
  init() {
    this.renderKPIs();
    this.renderCharts();
  }

  renderKPIs() {
    const orders = window.localStore.getItem('orders', []);
    const inventory = window.localStore.getItem('inventory', {});
    const customers = window.localStore.getItem('customers', []);

    const totalOrdersCount = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalDues = orders.reduce((sum, o) => sum + (o.remainingAmount || 0), 0);
    const readyStock = inventory.finishedStock ? inventory.finishedStock.readyBricks : 85000;
    const totalCustomersCount = customers.length;

    const kpiContainer = document.getElementById('adminKPIContainer');
    if (!containerCheck(kpiContainer)) return;

    kpiContainer.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#fee2e2; color:#ef4444;">📦</div>
        <div>
          <div class="kpi-val">${totalOrdersCount}</div>
          <div class="kpi-title">Total Orders</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#dcfce7; color:#10b981;">💰</div>
        <div>
          <div class="kpi-val">₹${(totalRevenue / 100000).toFixed(2)} L</div>
          <div class="kpi-title">Total Revenue</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#e0e7ff; color:#6366f1;">🧱</div>
        <div>
          <div class="kpi-val">${(readyStock / 1000).toFixed(0)}k</div>
          <div class="kpi-title">Ready Bricks Stock</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#fef3c7; color:#d97706;">⚠️</div>
        <div>
          <div class="kpi-val">₹${(totalDues / 100000).toFixed(2)} L</div>
          <div class="kpi-title">Pending Customer Dues</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#ccfbf1; color:#0d9488;">👥</div>
        <div>
          <div class="kpi-val">${totalCustomersCount}</div>
          <div class="kpi-title">Registered Clients</div>
        </div>
      </div>
    `;
  }

  renderCharts() {
    const chartContainer = document.getElementById('adminChartsContainer');
    if (!chartContainer) return;

    chartContainer.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.5rem;">
        <div class="data-card">
          <div class="card-header-flex">
            <h3>📈 Monthly Sales & Dispatch Trend</h3>
            <span style="font-size:0.8rem; color:#64748b;">Year 2026</span>
          </div>
          <div style="height:220px; display:flex; align-items:flex-end; gap:1.25rem; padding-top:1rem; border-bottom:1px solid #e2e8f0;">
            ${this.buildBarChart([
              { label: 'Apr', val: 4.2 },
              { label: 'May', val: 6.8 },
              { label: 'Jun', val: 8.5 },
              { label: 'Jul', val: 11.2 },
              { label: 'Aug', val: 14.5 }
            ])}
          </div>
        </div>
        <div class="data-card">
          <div class="card-header-flex">
            <h3>🔥 Production Yield vs Damage %</h3>
            <span style="font-size:0.8rem; color:#64748b;">Batch Statistics</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:1rem; justify-center; height:220px; padding:1rem 0;">
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:600; margin-bottom:4px;">
                <span>Good Yield Quality Bricks (97.3%)</span>
                <span style="color:#10b981;">1,16,800 Pcs</span>
              </div>
              <div style="height:12px; background:#e2e8f0; border-radius:6px; overflow:hidden;">
                <div style="width:97.3%; height:100%; background:#10b981;"></div>
              </div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:600; margin-bottom:4px;">
                <span>Damaged / Firing Breakage (2.7%)</span>
                <span style="color:#ef4444;">3,200 Pcs</span>
              </div>
              <div style="height:12px; background:#e2e8f0; border-radius:6px; overflow:hidden;">
                <div style="width:2.7%; height:100%; background:#ef4444;"></div>
              </div>
            </div>
            <div style="background:#f8fafc; padding:0.75rem; border-radius:var(--radius-sm); font-size:0.85rem; color:#475569; margin-top:auto;">
              💡 <strong>Kiln Performance:</strong> Chamber 01 & 03 firing output is operating at optimal 97.3% efficiency.
            </div>
          </div>
        </div>
      </div>
    `;
  }

  buildBarChart(data) {
    const maxVal = Math.max(...data.map(d => d.val));
    return data.map(item => {
      const heightPct = Math.round((item.val / maxVal) * 100);
      return `
        <div style="flex:1; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end;">
          <span style="font-size:0.75rem; font-weight:700; color:var(--primary); margin-bottom:4px;">₹${item.val}L</span>
          <div style="width:100%; height:${heightPct}%; background:linear-gradient(to top, var(--primary), var(--primary-light)); border-radius:6px 6px 0 0; transition:height 0.5s ease;"></div>
          <span style="font-size:0.8rem; font-weight:600; color:#64748b; margin-top:8px;">${item.label}</span>
        </div>
      `;
    }).join('');
  }
}

function containerCheck(el) {
  return el !== null && el !== undefined;
}

window.adminDashboard = new AdminDashboardModule();
