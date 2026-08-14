/**
 * 🧱 NSR BRICK ENTERPRISE - TRANSPORT & FLEET DELIVERY MODULE
 */

class TransportModule {
  init() {
    this.renderVehiclesTable();
  }

  renderVehiclesTable() {
    const vehicles = window.localStore.getItem('vehicles', []);
    const container = document.getElementById('vehiclesTableBody');
    if (!container) return;

    container.innerHTML = vehicles.map(v => `
      <tr>
        <td><strong>🚛 ${v.regNo}</strong></td>
        <td>${v.type}</td>
        <td>
          <div style="font-weight:600;">${v.driverName}</div>
          <div style="font-size:0.8rem; color:#64748b;">📱 ${v.driverPhone}</div>
        </td>
        <td><strong>${v.capacityBricks.toLocaleString()} Bricks</strong></td>
        <td><span class="badge-status badge-${v.status === 'Available' ? 'ready' : (v.status === 'Out for Delivery' ? 'dispatched' : 'confirmed')}">${v.status}</span></td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="transportModule.openVehicleModal('${v.id}')">
            ⚙️ Edit Vehicle
          </button>
        </td>
      </tr>
    `).join('');
  }

  openVehicleModal(vehId) {
    const vehicles = window.localStore.getItem('vehicles', []);
    const v = vehicles.find(item => item.id === vehId);
    if (!v) return;

    document.getElementById('vehModalId').value = v.id;
    document.getElementById('vehModalRegNo').value = v.regNo;
    document.getElementById('vehModalType').value = v.type;
    document.getElementById('vehModalDriver').value = v.driverName;
    document.getElementById('vehModalPhone').value = v.driverPhone;
    document.getElementById('vehModalStatus').value = v.status;

    const modal = document.getElementById('vehicleModal');
    if (modal) modal.classList.add('show');
  }

  saveVehicle() {
    const vehId = document.getElementById('vehModalId').value;
    const vehicles = window.localStore.getItem('vehicles', []);
    const idx = vehicles.findIndex(v => v.id === vehId);

    if (idx !== -1) {
      vehicles[idx].regNo = document.getElementById('vehModalRegNo').value;
      vehicles[idx].type = document.getElementById('vehModalType').value;
      vehicles[idx].driverName = document.getElementById('vehModalDriver').value;
      vehicles[idx].driverPhone = document.getElementById('vehModalPhone').value;
      vehicles[idx].status = document.getElementById('vehModalStatus').value;

      window.localStore.setItem('vehicles', vehicles);
      window.notifService.showToast(`Vehicle ${vehicles[idx].regNo} updated!`, 'success');
      this.renderVehiclesTable();
      document.getElementById('vehicleModal').classList.remove('show');
    }
  }

  addNewVehicle(data) {
    const vehicles = window.localStore.getItem('vehicles', []);
    const newVeh = {
      id: `VEH-0${vehicles.length + 1}`,
      regNo: data.regNo,
      type: data.type,
      driverName: data.driverName,
      driverPhone: data.driverPhone,
      capacityBricks: parseInt(data.capacity),
      status: "Available"
    };

    vehicles.push(newVeh);
    window.localStore.setItem('vehicles', vehicles);
    window.notifService.showToast(`New vehicle ${newVeh.regNo} added to fleet`, 'success');
    this.renderVehiclesTable();
  }
}

window.transportModule = new TransportModule();
