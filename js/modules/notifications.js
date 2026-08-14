/**
 * 🧱 NSR BRICK ENTERPRISE - NOTIFICATIONS MODULE
 */

class NotificationService {
  constructor() {
    this.notifications = window.localStore.getItem('notifications', [
      { id: "NT-1", title: "Order ORD-2026-001 Confirmed", message: "10,000 Red Clay Bricks scheduled for production.", time: "10 mins ago", unread: true },
      { id: "NT-2", title: "Kiln Chamber 01 Reached 850°C", message: "Optimal firing temperature maintained by Ramesh.", time: "45 mins ago", unread: true },
      { id: "NT-3", title: "Dispatch Alert: Vehicle AP-26-TB-1234", message: "Out for delivery to Gudur site.", time: "2 hours ago", unread: false }
    ]);
  }

  showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = '🔔';
    if (type === 'success') icon = '✅';
    if (type === 'warning') icon = '⚠️';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `<span>${icon}</span> <div>${message}</div>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  addNotification(title, message) {
    const newNotif = {
      id: `NT-${Date.now()}`,
      title,
      message,
      time: 'Just now',
      unread: true
    };
    this.notifications.unshift(newNotif);
    window.localStore.setItem('notifications', this.notifications);
    this.showToast(`${title}: ${message}`, 'info');
    this.renderBellBadge();
  }

  renderBellBadge() {
    const unreadCount = this.notifications.filter(n => n.unread).length;
    const badge = document.getElementById('notifBadge');
    if (badge) {
      badge.textContent = unreadCount;
      badge.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
  }
}

window.notifService = new NotificationService();
