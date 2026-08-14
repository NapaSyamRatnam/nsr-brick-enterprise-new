/**
 * 🧱 NSR BRICK ENTERPRISE - PUBLIC LANDING & CUSTOMER INTERACTIVE MODULE
 */

class LandingModule {
  constructor() {
    this.ratePerKm = 120; // ₹120 per KM freight base for 10k bricks
  }

  init() {
    this.renderProducts();
    this.renderGallery();
    this.renderReviews();
    this.bindEvents();
  }

  calculateFreight(qty, distanceKm) {
    if (!qty || qty <= 0) return 0;
    if (!distanceKm || distanceKm <= 0) return 0;
    const vehicleLoads = Math.ceil(qty / 10000);
    const baseFreight = distanceKm * 120 * vehicleLoads;
    return Math.max(1500, baseFreight); // Min freight ₹1,500
  }

  renderProducts() {
    const products = window.localStore.getItem('products', []);
    const container = document.getElementById('publicProductsGrid');
    if (!container) return;

    container.innerHTML = products.map(p => `
      <div class="product-card">
        <div class="product-img-wrap">
          <img src="${p.image}" alt="${p.name}" class="product-img">
          <span class="product-badge">${p.grade}</span>
        </div>
        <div class="product-body">
          <h3 class="product-title">${p.name}</h3>
          <div class="product-specs">
            <span>📏 ${p.dimensions}</span>
            <span>⚖️ ${p.weight}</span>
            <span>📦 Stock: ${p.availableQty.toLocaleString()}</span>
          </div>
          <p style="font-size:0.85rem; color:#64748b; margin-bottom:1rem;">${p.description}</p>
          <div class="product-price-row">
            <div>
              <div class="price-unit">₹${p.pricePerUnit.toFixed(2)} <span style="font-size:0.8rem; font-weight:normal; color:#64748b;">/ brick</span></div>
              <div class="price-bulk">Bulk: ₹${p.pricePerThousand.toLocaleString()} / 1,000</div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="landingModule.openOrderModal('${p.id}')">
              🛒 Order Now
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderGallery() {
    const galleryItems = [
      { title: "Kiln Chamber High Firing", cat: "Kiln", img: "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=600&q=80" },
      { title: "Raw Clay Processing", cat: "Factory", img: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=600&q=80" },
      { title: "Automated Moulding Unit", cat: "Production", img: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80" },
      { title: "Finished Red Brick Stack", cat: "Inventory", img: "https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?auto=format&fit=crop&w=600&q=80" }
    ];

    const container = document.getElementById('publicGalleryGrid');
    if (!container) return;

    container.innerHTML = galleryItems.map(item => `
      <div class="gallery-item">
        <img src="${item.img}" alt="${item.title}" class="gallery-img">
        <div class="gallery-overlay">
          <div>
            <span style="font-size:0.75rem; text-transform:uppercase; color:var(--accent); font-weight:700;">${item.cat}</span>
            <h4 style="color:white; margin-top:2px;">${item.title}</h4>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderReviews() {
    const reviews = window.localStore.getItem('reviews', []);
    const container = document.getElementById('reviewsContainer');
    if (!container) return;

    container.innerHTML = reviews.map(r => `
      <div style="background:white; padding:1.5rem; border-radius:var(--radius-md); border:1px solid var(--border-color); box-shadow:var(--shadow-sm);">
        <div style="color:var(--accent); font-size:1.1rem; margin-bottom:0.5rem;">
          ${'⭐'.repeat(Math.floor(r.rating))} (${r.rating})
        </div>
        <p style="font-style:italic; font-size:0.95rem; margin-bottom:1rem; color:#334155;">"${r.comment}"</p>
        <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #f1f5f9; padding-top:0.75rem;">
          <strong style="color:var(--secondary-dark); font-size:0.9rem;">${r.author}</strong>
          <span style="font-size:0.8rem; color:#94a3b8;">${r.project}</span>
        </div>
      </div>
    `).join('');
  }

  bindEvents() {
    // Freight Calc Input Event Listener
    const qtyInput = document.getElementById('heroCalcQty');
    const distInput = document.getElementById('heroCalcDist');

    const updateCalc = () => {
      const qty = parseInt(qtyInput?.value || 0);
      const dist = parseInt(distInput?.value || 0);
      const prodSelect = document.getElementById('heroCalcProd');
      const products = window.localStore.getItem('products', []);
      const selectedProd = products.find(p => p.id === prodSelect?.value) || products[0];

      const unitPrice = selectedProd ? selectedProd.pricePerUnit : 8;
      const brickCost = qty * unitPrice;
      const freight = this.calculateFreight(qty, dist);
      const total = brickCost + freight;

      const resultBox = document.getElementById('heroCalcResult');
      if (resultBox) {
        resultBox.innerHTML = `
          <div>
            <div style="font-size:0.8rem; color:#cbd5e1;">Estimated Total (Inc. Freight)</div>
            <div class="calc-price">₹${total.toLocaleString('en-IN')}</div>
          </div>
          <div style="text-align:right; font-size:0.8rem; color:#94a3b8;">
            Bricks: ₹${brickCost.toLocaleString('en-IN')}<br>
            Freight (${dist} KM): ₹${freight.toLocaleString('en-IN')}
          </div>
        `;
      }
    };

    if (qtyInput) qtyInput.addEventListener('input', updateCalc);
    if (distInput) distInput.addEventListener('input', updateCalc);
    document.getElementById('heroCalcProd')?.addEventListener('change', updateCalc);
    updateCalc();
  }

  openOrderModal(productId) {
    const products = window.localStore.getItem('products', []);
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('orderModal');
    if (!modal) return;

    document.getElementById('orderModalProductId').value = product.id;
    document.getElementById('orderModalProductName').textContent = product.name;
    document.getElementById('orderModalUnitPrice').value = product.pricePerUnit;
    
    // Trigger calculation inside modal
    this.updateModalOrderSummary();
    modal.classList.add('show');
  }

  updateModalOrderSummary() {
    const qty = parseInt(document.getElementById('orderModalQty')?.value || 10000);
    const unitPrice = parseFloat(document.getElementById('orderModalUnitPrice')?.value || 8);
    const dist = parseInt(document.getElementById('orderModalDist')?.value || 25);

    const subtotal = qty * unitPrice;
    const freight = this.calculateFreight(qty, dist);
    const total = subtotal + freight;
    const minAdvance = Math.round(total * 0.3); // 30% advance

    const summaryBox = document.getElementById('orderModalSummary');
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem; font-size:0.9rem;">
          <span>Brick Subtotal (${qty.toLocaleString()} pcs @ ₹${unitPrice}):</span>
          <strong>₹${subtotal.toLocaleString('en-IN')}</strong>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:0.4rem; font-size:0.9rem;">
          <span>Estimated Transport (${dist} KM):</span>
          <strong>₹${freight.toLocaleString('en-IN')}</strong>
        </div>
        <div style="display:flex; justify-content:space-between; border-top:1px solid #cbd5e1; padding-top:0.5rem; font-size:1.1rem; color:var(--primary-dark);">
          <strong>Total Order Amount:</strong>
          <strong>₹${total.toLocaleString('en-IN')}</strong>
        </div>
        <div style="margin-top:0.5rem; font-size:0.8rem; color:#059669; font-weight:600;">
          💡 Recommended Advance: ₹${minAdvance.toLocaleString('en-IN')} (30%)
        </div>
      `;
    }
  }

  sendWhatsAppInquiry() {
    const prodName = document.getElementById('orderModalProductName')?.textContent || "Red Clay Bricks";
    const qty = document.getElementById('orderModalQty')?.value || 10000;
    const loc = document.getElementById('orderModalLoc')?.value || "Nellore";

    const text = encodeURIComponent(`Hello NSR Brick Enterprise,\n\nI would like to place an order / get a quotation:\n- Product: ${prodName}\n- Quantity: ${qty} bricks\n- Delivery Location: ${loc}\n\nPlease provide quotation and confirmation.`);
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  }
}

window.landingModule = new LandingModule();
