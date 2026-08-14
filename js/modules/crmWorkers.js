/**
 * 🧱 NSR BRICK ENTERPRISE - CRM & WORKERS MODULE
 */

class CRMWorkersModule {
  init() {
    this.renderCustomersTable();
    this.renderWorkersTable();
  }

  renderCustomersTable() {
    const customers = window.localStore.getItem('customers', []);
    const container = document.getElementById('customersTableBody');
    if (!container) return;

    container.innerHTML = customers.map(c => `
      <tr>
        <td><strong>${c.id}</strong></td>
        <td>
          <div style="font-weight:600; color:var(--secondary-dark);">${c.name}</div>
          <div style="font-size:0.8rem; color:#64748b;">GST: ${c.gstin}</div>
        </td>
        <td><span class="badge-status badge-confirmed">${c.category}</span></td>
        <td>
          <div>📱 ${c.phone}</div>
          <div style="font-size:0.8rem; color:#64748b;">📍 ${c.location}</div>
        </td>
        <td><strong>${c.totalOrders} Orders</strong></td>
        <td>₹${c.totalSpent.toLocaleString('en-IN')}</td>
        <td><span style="color:${c.outstandingBalance > 0 ? '#ef4444' : '#10b981'}; font-weight:700;">₹${c.outstandingBalance.toLocaleString('en-IN')}</span></td>
      </tr>
    `).join('');
  }

  renderWorkersTable() {
    const workers = window.localStore.getItem('workers', []);
    const container = document.getElementById('workersTableBody');
    if (!container) return;

    container.innerHTML = workers.map(w => `
      <tr>
        <td><strong>${w.id}</strong></td>
        <td>
          <div style="font-weight:600;">${w.name}</div>
          <div style="font-size:0.8rem; color:#64748b;">📱 ${w.phone}</div>
        </td>
        <td><span class="badge-status badge-ready">${w.role}</span></td>
        <td>${w.shift}</td>
        <td>₹${w.dailyWage} / day</td>
        <td><strong>${w.attendanceThisMonth} Days</strong></td>
        <td><span style="font-size:0.85rem; color:#475569;">${w.assignedArea}</span></td>
      </tr>
    `).join('');
  }

  addNewCustomer(data) {
    const customers = window.localStore.getItem('customers', []);
    const newC = {
      id: `CUST-00${customers.length + 1}`,
      name: data.name,
      category: data.category,
      phone: data.phone,
      email: data.email,
      gstin: data.gstin || "N/A",
      location: data.location,
      totalOrders: 0,
      totalSpent: 0,
      outstandingBalance: 0
    };

    customers.unshift(newC);
    window.localStore.setItem('customers', customers);
    window.notifService.showToast(`Customer ${newC.name} registered`, 'success');
    this.renderCustomersTable();
  }

  addNewWorker(data) {
    const workers = window.localStore.getItem('workers', []);
    const newW = {
      id: `WRK-0${workers.length + 1}`,
      name: data.name,
      role: data.role,
      phone: data.phone,
      shift: data.shift,
      dailyWage: parseFloat(data.wage),
      attendanceThisMonth: 0,
      assignedArea: data.area
    };

    workers.push(newW);
    window.localStore.setItem('workers', workers);
    window.notifService.showToast(`Worker ${newW.name} added`, 'success');
    this.renderWorkersTable();
  }
}

window.crmWorkersModule = new CRMWorkersModule();
