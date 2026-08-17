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
    this.initHeroTaglineRotator();
    this.initJourneyTimeline();
  }

  initHeroTaglineRotator() {
    const rotaterEl = document.getElementById('heroTaglineRotator');
    if (!rotaterEl) return;
    const taglines = [
      "🛡️ Built for Strength",
      "🤝 Made with Care",
      "🚛 Delivered with Trust",
      "🧱 Supporting Every Strong Foundation"
    ];
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % taglines.length;
      rotaterEl.style.opacity = '0';
      setTimeout(() => {
        rotaterEl.textContent = taglines[idx];
        rotaterEl.style.opacity = '1';
      }, 200);
    }, 2800);
  }

  initJourneyTimeline() {
    this.journeySteps = [
      {
        num: 1,
        title: "STEP 01 — Selected Clay 🌱",
        subtitle: "Raw Material Selection",
        icon: "🌱",
        desc: "Carefully tested & selected high-grade alluvial red clay from riverbanks ensuring high plasticity and optimal mineral composition.",
        detail: "Lab Tested for Soil Density & Mineral Content"
      },
      {
        num: 2,
        title: "STEP 02 — Preparation ⚙️",
        subtitle: "Processing & Mixing",
        icon: "⚙️",
        desc: "Clay is crushed, sieved, and blended with precise water ratios in automated pug mills for uniform consistency.",
        detail: "Homogeneous Moisture Blend (18-20%)"
      },
      {
        num: 3,
        title: "STEP 03 — Moulding 🧱",
        subtitle: "Precision Shaping",
        icon: "🧱",
        desc: "High-pressure hydraulic & vacuum extrusion presses shape bricks into exact dimensions with sharp edges.",
        detail: "Zero Variance in Dimensions (9 × 4.25 × 2.75 in)"
      },
      {
        num: 4,
        title: "STEP 04 — Drying ☀️",
        subtitle: "Controlled Pre-Drying",
        icon: "☀️",
        desc: "Green bricks are dried under shaded yards with natural air circulation to remove excess moisture before firing.",
        detail: "Prevents Shrinkage Cracks & Warping"
      },
      {
        num: 5,
        title: "STEP 05 — Firing 🔥",
        subtitle: "Kiln High-Temperature Firing",
        icon: "🔥",
        desc: "Fired in automated Hoffmann kiln chambers at 1050°C for intense compressive strength & rich terracotta color.",
        detail: "Compressive Strength > 10.5 N/mm²"
      },
      {
        num: 6,
        title: "STEP 06 — Quality Check 🔍",
        subtitle: "Batch Testing & Grading",
        icon: "🔍",
        desc: "Every production batch undergoes drop tests, water absorption checks (< 12%), and sound resonance testing.",
        detail: "Grade A Certified Quality Standards"
      },
      {
        num: 7,
        title: "STEP 07 — Loading 🚛",
        subtitle: "Safe Fleet Transportation",
        icon: "🚛",
        desc: "Bricks are stacked using specialized rubberized cushions and loaded onto heavy 10-wheeler fleet trucks with zero breakage guarantees.",
        detail: "GPS Tracked Fleet Dispatch"
      },
      {
        num: 8,
        title: "STEP 08 — Your Construction Site 🏗️",
        subtitle: "Building Strong Foundations",
        icon: "🏗️",
        desc: "Direct on-site unloading right at your project location. Your bricks become part of something bigger.",
        detail: "From Earth → To Your Foundation"
      }
    ];
  }

  selectJourneyStep(stepNum) {
    if (!this.journeySteps) this.initJourneyTimeline();
    const step = this.journeySteps.find(s => s.num === stepNum) || this.journeySteps[0];

    // Update step buttons active class
    document.querySelectorAll('.step-nav-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.step) === stepNum);
    });

    const cardContainer = document.getElementById('activeJourneyStepCard');
    if (!cardContainer) return;

    cardContainer.innerHTML = `
      <div class="step-number-badge">
        <span>${step.icon}</span>
        <span>0${step.num}</span>
      </div>
      <div>
        <div style="color:var(--accent); font-weight:800; font-size:0.85rem; text-transform:uppercase; letter-spacing:1px; margin-bottom:0.25rem;">${step.subtitle}</div>
        <h3 style="color:white; font-size:1.6rem; margin-bottom:0.75rem;">${step.title}</h3>
        <p style="color:#cbd5e1; font-size:1rem; line-height:1.6; margin-bottom:1rem;">${step.desc}</p>
        <div style="display:inline-flex; align-items:center; gap:6px; background:rgba(217, 119, 6, 0.2); border:1px solid rgba(217, 119, 6, 0.4); color:#fef08a; padding:6px 14px; border-radius:var(--radius-full); font-size:0.85rem; font-weight:700;">
          ✨ ${step.detail}
        </div>
      </div>
    `;
  }

  trackOrderById(searchId) {
    const inputVal = searchId || document.getElementById('orderTrackingInput')?.value?.trim();
    if (!inputVal) {
      window.notifService?.showToast('Please enter an Order ID to track', 'warning');
      return;
    }

    const orders = window.localStore.getItem('orders', []);
    const order = orders.find(o => o.id.toLowerCase() === inputVal.toLowerCase());

    const resultBox = document.getElementById('liveOrderTrackingResult');
    if (!resultBox) return;

    if (!order) {
      resultBox.innerHTML = `
        <div style="text-align:center; padding:2rem; background:#fff1f2; border:1px solid #fecdd3; border-radius:var(--radius-md); color:#9f1239;">
          ❌ No order found matching <strong>"${inputVal}"</strong>. Please verify your Order ID (e.g. <code>ORD-2026-001</code>).
        </div>
      `;
      return;
    }

    const steps = [
      { key: "Placed", label: "Order Placed", icon: "📋" },
      { key: "Confirmed", label: "Confirmed", icon: "✅" },
      { key: "Production", label: "Production", icon: "🏭" },
      { key: "Quality Check", label: "Quality Check", icon: "🔍" },
      { key: "Dispatched", label: "Dispatched", icon: "🚛" },
      { key: "On the Way", label: "On the Way", icon: "🚚" },
      { key: "Delivered", label: "Delivered", icon: "🏗️" }
    ];

    // Determine active step index
    let currentStepIdx = 0;
    if (order.status === 'Pending' || order.status === 'Confirmed') currentStepIdx = 1;
    if (order.status === 'Production' || order.status === 'In Kiln') currentStepIdx = 2;
    if (order.status === 'Quality Check') currentStepIdx = 3;
    if (order.status === 'Dispatched') currentStepIdx = 4;
    if (order.status === 'Out for Delivery') currentStepIdx = 5;
    if (order.status === 'Delivered') currentStepIdx = 6;

    resultBox.innerHTML = `
      <div style="background:#f8fafc; border-radius:var(--radius-md); padding:1.5rem; border:1px solid var(--border-color); margin-bottom:1.5rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="badge badge-success" style="font-size:0.8rem; margin-bottom:0.25rem;">Live Order Tracking</span>
            <h3 style="margin:0; font-size:1.3rem; color:var(--dark);">${order.id} — ${order.productName}</h3>
            <p style="font-size:0.88rem; color:#64748b; margin-top:2px;">Client: <strong>${order.customerName}</strong> | Delivery Location: <strong>${order.deliveryLocation}</strong></p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.8rem; color:#64748b;">Quantity</div>
            <div style="font-weight:800; font-size:1.2rem; color:var(--primary);">${order.quantity.toLocaleString()} pcs</div>
          </div>
        </div>

        <div class="tracking-steps-row">
          ${steps.map((st, idx) => {
            let statusClass = "";
            if (idx < currentStepIdx) statusClass = "completed";
            else if (idx === currentStepIdx) statusClass = "active";
            return `
              <div class="tracking-step-node ${statusClass}">
                <div class="step-dot">${idx < currentStepIdx ? '✓' : st.icon}</div>
                <span>${st.label}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  sendSmartFreightWhatsAppQuote() {
    const prodSelect = document.getElementById('bottomCalcProd');
    const products = window.localStore.getItem('products', []);
    const selectedProd = products.find(p => p.id === prodSelect?.value) || products[0];

    const qty = document.getElementById('bottomCalcQty')?.value || 10000;
    const dist = document.getElementById('bottomCalcDist')?.value || 25;

    const unitPrice = selectedProd.pricePerUnit;
    const brickCost = qty * unitPrice;
    const freight = this.calculateFreight(qty, dist);
    const gst = Math.round((brickCost + freight) * 0.05); // 5% GST
    const total = brickCost + freight + gst;

    const text = encodeURIComponent(`Hello NSR Brick Enterprise,\n\nI would like an official quotation:\n- Product: ${selectedProd.name}\n- Quantity: ${qty} bricks\n- Distance: ${dist} KM\n- Brick Cost: ₹${brickCost.toLocaleString()}\n- Freight Cost: ₹${freight.toLocaleString()}\n- GST (5%): ₹${gst.toLocaleString()}\n- Estimated Total: ₹${total.toLocaleString()}\n\nPlease confirm availability & delivery schedule.`);
    window.open(`https://wa.me/918919651683?text=${text}`, '_blank');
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
          <div style="display:flex; justify-content:space-between; align-items:start; margin-bottom:0.4rem;">
            <h3 class="product-title" style="margin:0;">${p.name}</h3>
            <span class="prod-perspective-badge">3D Verified</span>
          </div>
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
            <div style="display:flex; gap:6px;">
              <button class="btn btn-outline btn-sm" onclick="landingModule.openOrderModal('${p.id}')">View Specs</button>
              <button class="btn btn-primary btn-sm" onclick="landingModule.openOrderModal('${p.id}')">🛒 Quote</button>
            </div>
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
    // Freight Calculators
    const bottomQtyInput = document.getElementById('bottomCalcQty');
    const bottomDistInput = document.getElementById('bottomCalcDist');
    const bottomProdSelect = document.getElementById('bottomCalcProd');

    const updateBottomCalc = () => {
      const qty = parseInt(bottomQtyInput?.value || 0);
      const dist = parseInt(bottomDistInput?.value || 0);
      const products = window.localStore.getItem('products', []);
      const selectedProd = products.find(p => p.id === bottomProdSelect?.value) || products[0];

      const unitPrice = selectedProd ? selectedProd.pricePerUnit : 8;
      const brickCost = qty * unitPrice;
      const freight = this.calculateFreight(qty, dist);
      const gst = Math.round((brickCost + freight) * 0.05); // 5% GST
      const total = brickCost + freight + gst;

      const resultBox = document.getElementById('bottomCalcResult');
      if (resultBox) {
        resultBox.innerHTML = `
          <div>
            <div style="font-size:0.8rem; color:#cbd5e1;">Estimated Total (Inc. Freight & GST)</div>
            <div class="calc-price">₹${total.toLocaleString('en-IN')}</div>
          </div>
          <div style="text-align:right; font-size:0.8rem; color:#94a3b8;">
            Bricks: ₹${brickCost.toLocaleString('en-IN')}<br>
            Freight: ₹${freight.toLocaleString('en-IN')} | GST (5%): ₹${gst.toLocaleString('en-IN')}
          </div>
        `;
      }
    };

    if (bottomQtyInput) bottomQtyInput.addEventListener('input', updateBottomCalc);
    if (bottomDistInput) bottomDistInput.addEventListener('input', updateBottomCalc);
    if (bottomProdSelect) bottomProdSelect.addEventListener('change', updateBottomCalc);
    updateBottomCalc();
  }

  submitBottomContactForm() {
    const name = document.getElementById('bottomContactName')?.value || 'Ravi Builders';
    const phone = document.getElementById('bottomContactPhone')?.value || '+91 98765 43210';
    const prodSelect = document.getElementById('bottomCalcProd');
    const products = window.localStore.getItem('products', []);
    const selectedProd = products.find(p => p.id === prodSelect?.value) || products[0];
    const qty = parseInt(document.getElementById('bottomCalcQty')?.value || 10000);
    const dist = parseInt(document.getElementById('bottomCalcDist')?.value || 25);
    const loc = document.getElementById('bottomContactLoc')?.value || 'Plot 42, Green Park, Nellore';

    const unitPrice = selectedProd.pricePerUnit;
    const subtotal = qty * unitPrice;
    const freight = this.calculateFreight(qty, dist);
    const advancePaid = Math.round((subtotal + freight) * 0.3);

    const newOrder = window.orderModule?.createNewOrderFromCustomer({
      name: name,
      phone: phone,
      productName: selectedProd.name,
      productId: selectedProd.id,
      quantity: qty,
      unitPrice: unitPrice,
      subtotal: subtotal,
      freight: freight,
      advancePaid: advancePaid,
      location: loc,
      distance: dist,
      deliveryDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
    });

    window.notifService?.showToast(`✅ Order & Contact Inquiry Placed! Order ID: ${newOrder ? newOrder.id : 'ORD-NEW'}`, 'success');
    
    setTimeout(() => {
      window.app?.switchView('customer-portal');
    }, 1000);
  }

  openOrderModal(productId) {
    const products = window.localStore.getItem('products', []);
    const product = products.find(p => p.id === productId) || products[0];

    const modal = document.getElementById('orderModal');
    if (!modal) return;

    document.getElementById('orderModalProductId').value = product.id;
    document.getElementById('orderModalProductName').textContent = product.name;
    document.getElementById('orderModalUnitPrice').value = product.pricePerUnit;
    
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
    const minAdvance = Math.round(total * 0.3);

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
    window.open(`https://wa.me/918919651683?text=${text}`, '_blank');
  }
}

window.landingModule = new LandingModule();
