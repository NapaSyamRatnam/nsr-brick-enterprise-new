/**
 * 🧱 NSR BRICK ENTERPRISE - INVENTORY & STOCK MANAGEMENT MODULE
 */

class InventoryModule {
  init() {
    this.renderInventory();
  }

  renderInventory() {
    const inv = window.localStore.getItem('inventory', {});
    const container = document.getElementById('inventoryContainer');
    if (!container) return;

    const raw = inv.rawMaterials || [];
    const finished = inv.finishedStock || {};

    container.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.5rem; margin-bottom:2rem;">
        <div class="data-card">
          <div class="card-header-flex">
            <h3>🪨 Raw Material Stock</h3>
            <button class="btn btn-outline btn-sm" onclick="inventoryModule.openRefillModal()">➕ Refill Raw Stock</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:1rem;">
            ${raw.map(item => {
              const isLow = item.quantity <= item.minThreshold;
              return `
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:0.9rem; font-weight:600; margin-bottom:4px;">
                    <span>${item.name}</span>
                    <span style="color:${isLow ? '#ef4444' : '#10b981'}; font-weight:700;">
                      ${item.quantity} ${item.unit} ${isLow ? '⚠️ Low Stock' : ''}
                    </span>
                  </div>
                  <div style="height:10px; background:#e2e8f0; border-radius:5px; overflow:hidden;">
                    <div style="width:${Math.min(100, Math.round((item.quantity / 150) * 100))}%; height:100%; background:${isLow ? '#ef4444' : 'var(--primary)'};"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="data-card">
          <div class="card-header-flex">
            <h3>🧱 Finished Brick Stock</h3>
            <span style="font-size:0.8rem; color:#64748b;">Live Vault Balance</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
            <div style="background:#f8fafc; padding:1.25rem; border-radius:var(--radius-md); border-left:4px solid #10b981;">
              <div style="font-size:0.8rem; color:#64748b; font-weight:600;">READY STOCK</div>
              <div style="font-size:1.6rem; font-weight:800; color:var(--secondary-dark);">${(finished.readyBricks || 0).toLocaleString()}</div>
            </div>
            <div style="background:#f8fafc; padding:1.25rem; border-radius:var(--radius-md); border-left:4px solid #f59e0b;">
              <div style="font-size:0.8rem; color:#64748b; font-weight:600;">RESERVED ORDERS</div>
              <div style="font-size:1.6rem; font-weight:800; color:var(--secondary-dark);">${(finished.reservedBricks || 0).toLocaleString()}</div>
            </div>
            <div style="background:#f8fafc; padding:1.25rem; border-radius:var(--radius-md); border-left:4px solid #3b82f6;">
              <div style="font-size:0.8rem; color:#64748b; font-weight:600;">AVAILABLE FOR SALE</div>
              <div style="font-size:1.6rem; font-weight:800; color:var(--primary-dark);">${(finished.availableBricks || 0).toLocaleString()}</div>
            </div>
            <div style="background:#f8fafc; padding:1.25rem; border-radius:var(--radius-md); border-left:4px solid #ef4444;">
              <div style="font-size:0.8rem; color:#64748b; font-weight:600;">DAMAGED / SCRAP</div>
              <div style="font-size:1.6rem; font-weight:800; color:#ef4444;">${(finished.damagedBricks || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  openRefillModal() {
    const modal = document.getElementById('refillStockModal');
    if (modal) modal.classList.add('show');
  }

  submitRefill() {
    const matName = document.getElementById('refillMatSelect').value;
    const addQty = parseFloat(document.getElementById('refillQtyInput').value);

    const inv = window.localStore.getItem('inventory', {});
    if (inv.rawMaterials) {
      const mat = inv.rawMaterials.find(r => r.name === matName);
      if (mat) {
        mat.quantity += addQty;
        window.localStore.setItem('inventory', inv);
        window.notifService.showToast(`Refilled ${addQty} ${mat.unit} of ${matName}`, 'success');
        this.renderInventory();
        document.getElementById('refillStockModal').classList.remove('show');
      }
    }
  }
}

window.inventoryModule = new InventoryModule();
