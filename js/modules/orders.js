/**
 * 🧱 NSR BRICK ENTERPRISE - ORDER MANAGEMENT MODULE
 */

class OrderModule {
  init() {
    this.renderOrdersTable();
    this.renderCustomerOrdersTable();
  }

  renderCustomerOrdersTable() {
    const container = document.getElementById('customerOrdersTable');
    if (!container) return;

    const orders = window.localStore.getItem('orders', []);
    const currentUser = window.app?.currentUser;
    const userEmail = currentUser?.email;

    // Filter orders belonging to logged in customer, or show recent orders if user is viewing portal
    let customerOrders = orders;
    if (userEmail && window.authGuard?.normalizeRole(window.app?.currentRole) === 'customer') {
      const filtered = orders.filter(o => o.customerEmail === userEmail || (o.customerName && userEmail.toLowerCase().includes(o.customerName.toLowerCase())));
      if (filtered.length > 0) customerOrders = filtered;
    }

    if (customerOrders.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; color:#64748b; padding:2rem;">
            📦 No active orders found. Click <strong>"➕ New Brick Order"</strong> above to place your order!
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = customerOrders.map(o => `
      <tr>
        <td><strong>${o.id}</strong></td>
        <td>${o.productName || 'Premium Red Clay Brick'}</td>
        <td>${(o.quantity || 10000).toLocaleString()} Pcs</td>
        <td><strong>₹${(o.totalAmount || 81500).toLocaleString('en-IN')}</strong></td>
        <td><span class="badge-status badge-${(o.paymentStatus || 'pending').toLowerCase()}">${o.paymentStatus || 'Partial'}</span></td>
        <td>
          <span class="badge-status badge-${(o.status || 'Pending').toLowerCase()}">
            ${o.status === 'Pending' ? '⏳ Order Received' :
              o.status === 'Production' ? '🏭 In Production' :
              o.status === 'Firing' ? '🔥 Kiln Firing' :
              o.status === 'Dispatched' ? '🚛 Fleet Dispatched' :
              o.status === 'Delivered' ? '✅ Delivered' : o.status}
          </span>
        </td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="paymentsModule.openInvoiceModal('${o.id}')">
            🧾 Invoice
          </button>
        </td>
      </tr>
    `).join('');
  }

  renderOrdersTable(filterStatus = 'ALL') {
    const orders = window.localStore.getItem('orders', []);
    const container = document.getElementById('ordersTableBody');
    if (!container) return;

    const filtered = filterStatus === 'ALL' ? orders : orders.filter(o => o.status === filterStatus);

    container.innerHTML = filtered.map(o => `
      <tr>
        <td><strong>${o.id}</strong></td>
        <td>
          <div style="font-weight:600;">${o.customerName}</div>
          <div style="font-size:0.8rem; color:#64748b;">📱 ${o.customerPhone}</div>
        </td>
        <td>
          <div style="font-weight:600;">${o.productName}</div>
          <div style="font-size:0.8rem; color:#64748b;">Qty: ${o.quantity.toLocaleString()} pcs</div>
        </td>
        <td>
          <div style="font-weight:700; color:var(--primary-dark);">₹${o.totalAmount.toLocaleString('en-IN')}</div>
          <div style="font-size:0.75rem; color:#64748b;">Adv: ₹${o.advancePaid.toLocaleString('en-IN')}</div>
        </td>
        <td>
          <span class="badge-status badge-${o.status.toLowerCase()}">${o.status}</span>
        </td>
        <td>
          <div style="font-size:0.85rem;">🚚 ${o.assignedVehicle || 'Unassigned'}</div>
          <div style="font-size:0.75rem; color:#64748b;">${o.deliveryLocation}</div>
        </td>
        <td>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="orderModule.openStatusModal('${o.id}')" title="Change Status">
              ⚙️ Status
            </button>
            <button class="btn btn-secondary btn-sm" onclick="paymentsModule.openInvoiceModal('${o.id}')" title="Print Invoice">
              🧾 Invoice
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  openStatusModal(orderId) {
    const orders = window.localStore.getItem('orders', []);
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    document.getElementById('statusModalOrderId').value = order.id;
    document.getElementById('statusModalCurrentStatus').textContent = order.status;
    document.getElementById('statusModalSelect').value = order.status;
    document.getElementById('statusModalVehicleSelect').value = order.assignedVehicle || '';

    const modal = document.getElementById('orderStatusModal');
    if (modal) modal.classList.add('show');
  }

  updateOrderStatus() {
    const orderId = document.getElementById('statusModalOrderId').value;
    const newStatus = document.getElementById('statusModalSelect').value;
    const assignedVehicle = document.getElementById('statusModalVehicleSelect').value;

    const orders = window.localStore.getItem('orders', []);
    const index = orders.findIndex(o => o.id === orderId);

    if (index !== -1) {
      orders[index].status = newStatus;
      if (assignedVehicle) orders[index].assignedVehicle = assignedVehicle;

      window.localStore.setItem('orders', orders);
      window.notifService.showToast(`Order ${orderId} updated to ${newStatus}`, 'success');
      window.notifService.addNotification(`Order Update: ${orderId}`, `Status changed to ${newStatus}`);

      this.renderOrdersTable();
      this.renderCustomerOrdersTable();
      document.getElementById('orderStatusModal').classList.remove('show');
    }
  }

  createNewOrderFromCustomer(data) {
    const orders = window.localStore.getItem('orders', []);
    const currentUser = window.app?.currentUser;
    const newOrder = {
      id: `ORD-2026-00${orders.length + 1}`,
      customerName: data.name,
      customerEmail: currentUser?.email || data.email || '',
      customerPhone: data.phone,
      productName: data.productName,
      productId: data.productId,
      quantity: data.quantity,
      unitPrice: data.unitPrice,
      subtotal: data.subtotal,
      freightCost: data.freight,
      totalAmount: data.subtotal + data.freight,
      advancePaid: data.advancePaid || 0,
      remainingAmount: (data.subtotal + data.freight) - (data.advancePaid || 0),
      deliveryLocation: data.location,
      distanceKm: data.distance,
      deliveryDate: data.deliveryDate,
      status: "Pending",
      paymentStatus: data.advancePaid > 0 ? "Partial" : "Pending",
      assignedVehicle: "Unassigned",
      notes: data.notes || "",
      createdAt: new Date().toISOString().split('T')[0]
    };

    orders.unshift(newOrder);
    window.localStore.setItem('orders', orders);

    // Update customer stats
    const customers = window.localStore.getItem('customers', []);
    const cust = customers.find(c => c.phone === data.phone);
    if (cust) {
      cust.totalOrders += 1;
      cust.totalSpent += newOrder.totalAmount;
      cust.outstandingBalance += newOrder.remainingAmount;
      window.localStore.setItem('customers', customers);
    }

    window.notifService.showToast(`Order ${newOrder.id} placed successfully!`, 'success');
    window.notifService.addNotification(`New Order ${newOrder.id}`, `${newOrder.customerName} ordered ${newOrder.quantity} bricks`);
    
    this.renderOrdersTable();
    this.renderCustomerOrdersTable();
    return newOrder;
  }
}

window.orderModule = new OrderModule();
