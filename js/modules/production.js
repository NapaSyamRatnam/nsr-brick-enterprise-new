/**
 * 🧱 NSR BRICK ENTERPRISE - PRODUCTION MANAGEMENT MODULE
 */

class ProductionModule {
  init() {
    this.renderProductionTable();
  }

  renderProductionTable() {
    const batches = window.localStore.getItem('production', []);
    const container = document.getElementById('productionTableBody');
    if (!container) return;

    container.innerHTML = batches.map(b => `
      <tr>
        <td><strong>${b.batchCode}</strong></td>
        <td>${b.productName}</td>
        <td>
          <div>🧱 Clay: ${b.rawClayTons} Tons</div>
          <div style="font-size:0.8rem; color:#64748b;">⚡ Coal: ${b.coalTons} Tons | 💧 Water: ${b.waterLiters}L</div>
        </td>
        <td>${b.mouldedQty.toLocaleString()}</td>
        <td><span style="color:#ef4444; font-weight:700;">${b.damagedQty.toLocaleString()}</span></td>
        <td><span style="color:#10b981; font-weight:700;">${b.goodQty.toLocaleString()}</span></td>
        <td>🔥 ${b.kilnChamber}</td>
        <td><span class="badge-status badge-${b.status === 'Completed' ? 'delivered' : 'production'}">${b.status}</span></td>
      </tr>
    `).join('');
  }

  addProductionBatch(data) {
    const batches = window.localStore.getItem('production', []);
    const newBatch = {
      id: `BATCH-2026-00${batches.length + 1}`,
      batchCode: `BATCH-AUG-0${batches.length + 1}`,
      productName: data.productName,
      rawClayTons: parseFloat(data.rawClay),
      waterLiters: parseFloat(data.water),
      coalTons: parseFloat(data.coal),
      mouldedQty: parseInt(data.moulded),
      damagedQty: parseInt(data.damaged),
      goodQty: parseInt(data.moulded) - parseInt(data.damaged),
      kilnChamber: data.chamber,
      operator: data.operator,
      startDate: new Date().toISOString().split('T')[0],
      endDate: data.endDate,
      status: "In Progress"
    };

    batches.unshift(newBatch);
    window.localStore.setItem('production', batches);

    // Auto-update raw material inventory
    const inventory = window.localStore.getItem('inventory', {});
    if (inventory.rawMaterials) {
      const clay = inventory.rawMaterials.find(r => r.name === 'Raw Clay');
      if (clay) clay.quantity = Math.max(0, clay.quantity - newBatch.rawClayTons);
      const coal = inventory.rawMaterials.find(r => r.name.includes('Coal'));
      if (coal) coal.quantity = Math.max(0, coal.quantity - newBatch.coalTons);
      window.localStore.setItem('inventory', inventory);
    }

    window.notifService.showToast(`Production batch ${newBatch.batchCode} created!`, 'success');
    this.renderProductionTable();
  }
}

window.productionModule = new ProductionModule();
