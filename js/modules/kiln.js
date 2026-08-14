/**
 * 🧱 NSR BRICK ENTERPRISE - KILN & CHAMBER MANAGEMENT MODULE
 */

class KilnModule {
  init() {
    this.renderKilnGrid();
  }

  renderKilnGrid() {
    const chambers = window.localStore.getItem('kiln_chambers', []);
    const container = document.getElementById('kilnGridContainer');
    if (!container) return;

    container.innerHTML = chambers.map(c => {
      const isFiring = c.status === 'Firing';
      const tempPct = Math.min(100, Math.round((c.tempC / 1000) * 100));

      return `
        <div class="chamber-card ${isFiring ? 'status-firing' : ''}">
          <div class="chamber-header">
            <div class="chamber-number">🔥 ${c.chamberNo}</div>
            <span class="status-pill ${c.status.toLowerCase()}">${c.status}</span>
          </div>

          <div style="font-size:0.85rem; color:#64748b; margin-bottom:0.75rem;">
            <div>📦 Loaded: <strong>${c.loaded.toLocaleString()}</strong> / ${c.capacity.toLocaleString()}</div>
            <div>👷 Operator: <strong>${c.operator}</strong></div>
            <div>⚡ Fuel Used: <strong>${c.fuelUsedTons} Tons</strong></div>
          </div>

          <div class="temp-gauge-wrap">
            <div style="display:flex; justify-space-between; font-size:0.8rem; font-weight:700; margin-bottom:4px;">
              <span>Temperature</span>
              <span style="color:${isFiring ? '#ef4444' : '#0284c7'};">${c.tempC}°C</span>
            </div>
            <div class="temp-bar-bg">
              <div class="temp-bar-fill" style="width:${tempPct}%;"></div>
            </div>
          </div>

          <div style="display:flex; gap:0.5rem; margin-top:1rem;">
            <button class="btn btn-outline btn-sm" style="flex:1;" onclick="kilnModule.openChamberModal('${c.id}')">
              ⚙️ Manage Chamber
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  openChamberModal(chamberId) {
    const chambers = window.localStore.getItem('kiln_chambers', []);
    const c = chambers.find(ch => ch.id === chamberId);
    if (!c) return;

    document.getElementById('kilnModalId').value = c.id;
    document.getElementById('kilnModalChamberNo').textContent = c.chamberNo;
    document.getElementById('kilnModalStatus').value = c.status;
    document.getElementById('kilnModalTemp').value = c.tempC;
    document.getElementById('kilnModalLoaded').value = c.loaded;
    document.getElementById('kilnModalFuel').value = c.fuelUsedTons;
    document.getElementById('kilnModalOperator').value = c.operator;

    const modal = document.getElementById('kilnChamberModal');
    if (modal) modal.classList.add('show');
  }

  saveChamberData() {
    const chamberId = document.getElementById('kilnModalId').value;
    const chambers = window.localStore.getItem('kiln_chambers', []);
    const index = chambers.findIndex(ch => ch.id === chamberId);

    if (index !== -1) {
      chambers[index].status = document.getElementById('kilnModalStatus').value;
      chambers[index].tempC = parseInt(document.getElementById('kilnModalTemp').value);
      chambers[index].loaded = parseInt(document.getElementById('kilnModalLoaded').value);
      chambers[index].fuelUsedTons = parseFloat(document.getElementById('kilnModalFuel').value);
      chambers[index].operator = document.getElementById('kilnModalOperator').value;

      window.localStore.setItem('kiln_chambers', chambers);
      window.notifService.showToast(`${chambers[index].chamberNo} updated successfully!`, 'success');

      this.renderKilnGrid();
      document.getElementById('kilnChamberModal').classList.remove('show');
    }
  }
}

window.kilnModule = new KilnModule();
