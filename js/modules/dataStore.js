/**
 * 🧱 NSR BRICK ENTERPRISE - DATA STORE & SEED DATA ENGINE
 */

const SEED_DATA = {
  products: [
    {
      id: "PROD-001",
      name: "Premium Red Clay Brick",
      type: "Red Clay",
      dimensions: "9 × 4.25 × 2.75 inches",
      grade: "Grade A Premium",
      weight: "3.2 kg",
      pricePerUnit: 8.00,
      pricePerThousand: 7500.00,
      availableQty: 85000,
      minOrderQty: 1000,
      status: "Available",
      image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80",
      description: "High-density kiln-fired red clay bricks with superior compressive strength (>10.5 MPa) and low water absorption."
    },
    {
      id: "PROD-002",
      name: "Fly Ash Building Brick",
      type: "Fly Ash",
      dimensions: "9 × 4 × 3 inches",
      grade: "Standard Industrial",
      weight: "2.8 kg",
      pricePerUnit: 6.00,
      pricePerThousand: 5600.00,
      availableQty: 42000,
      minOrderQty: 1000,
      status: "Available",
      image: "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=600&q=80",
      description: "Eco-friendly, precise dimension fly ash bricks with thermal insulation properties and uniform smooth finish."
    },
    {
      id: "PROD-003",
      name: "Hollow Concrete Block",
      type: "Concrete Block",
      dimensions: "16 × 8 × 8 inches",
      grade: "Structural Heavy Duty",
      weight: "14.5 kg",
      pricePerUnit: 45.00,
      pricePerThousand: 42000.00,
      availableQty: 15000,
      minOrderQty: 100,
      status: "Available",
      image: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=600&q=80",
      description: "Heavy load-bearing hollow concrete masonry blocks for fast construction and reduced structural dead load."
    },
    {
      id: "PROD-004",
      name: "Refractory Fire Clay Brick",
      type: "Fire Brick",
      dimensions: "9 × 4.5 × 2.5 inches",
      grade: "High Heat Resistant",
      weight: "3.6 kg",
      pricePerUnit: 24.00,
      pricePerThousand: 22500.00,
      availableQty: 8000,
      minOrderQty: 500,
      status: "Available",
      image: "https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?auto=format&fit=crop&w=600&q=80",
      description: "Specialized firebrick capable of withstanding temperatures up to 1300°C, suitable for furnaces and chimneys."
    }
  ],

  orders: [
    {
      id: "ORD-2026-001",
      customerName: "Ravi Builders & Infra",
      customerPhone: "+91 98765 43210",
      productName: "Premium Red Clay Brick",
      productId: "PROD-001",
      quantity: 10000,
      unitPrice: 7.50,
      subtotal: 75000,
      freightCost: 6500,
      totalAmount: 81500,
      advancePaid: 40000,
      remainingAmount: 41500,
      deliveryLocation: "Plot 42, Green Park Colony, Nellore",
      distanceKm: 32,
      deliveryDate: "2026-08-16",
      status: "Production",
      paymentStatus: "Partial",
      assignedVehicle: "AP-26-TA-8899",
      notes: "Requires crane unloading at site",
      createdAt: "2026-08-14"
    },
    {
      id: "ORD-2026-002",
      customerName: "Kumar Constructions",
      customerPhone: "+91 91234 56789",
      productName: "Fly Ash Building Brick",
      productId: "PROD-002",
      quantity: 5000,
      unitPrice: 5.60,
      subtotal: 28000,
      freightCost: 3500,
      totalAmount: 31500,
      advancePaid: 31500,
      remainingAmount: 0,
      deliveryLocation: "Bypass Road, Gudur",
      distanceKm: 18,
      deliveryDate: "2026-08-15",
      status: "Dispatched",
      paymentStatus: "Paid",
      assignedVehicle: "AP-26-TB-1234",
      notes: "Deliver before 2 PM",
      createdAt: "2026-08-13"
    },
    {
      id: "ORD-2026-003",
      customerName: "ABC Developers Pvt Ltd",
      customerPhone: "+91 99887 76655",
      productName: "Premium Red Clay Brick",
      productId: "PROD-001",
      quantity: 20000,
      unitPrice: 7.50,
      subtotal: 150000,
      freightCost: 12000,
      totalAmount: 162000,
      advancePaid: 162000,
      remainingAmount: 0,
      deliveryLocation: "Industrial Estate, Kavali",
      distanceKm: 55,
      deliveryDate: "2026-08-12",
      status: "Delivered",
      paymentStatus: "Paid",
      assignedVehicle: "AP-26-TC-9900",
      notes: "Payment received via NEFT",
      createdAt: "2026-08-10"
    }
  ],

  production: [
    {
      id: "BATCH-2026-001",
      batchCode: "BATCH-AUG-01",
      productName: "Premium Red Clay Brick",
      rawClayTons: 20,
      waterLiters: 4000,
      coalTons: 2.5,
      mouldedQty: 18000,
      damagedQty: 500,
      goodQty: 17500,
      kilnChamber: "Chamber 03",
      operator: "Ramesh Kumar",
      startDate: "2026-08-10",
      endDate: "2026-08-14",
      status: "Completed"
    },
    {
      id: "BATCH-2026-002",
      batchCode: "BATCH-AUG-02",
      productName: "Premium Red Clay Brick",
      rawClayTons: 25,
      waterLiters: 5200,
      coalTons: 3.0,
      mouldedQty: 22000,
      damagedQty: 400,
      goodQty: 21600,
      kilnChamber: "Chamber 01",
      operator: "Suresh Babu",
      startDate: "2026-08-13",
      endDate: "2026-08-17",
      status: "In Progress"
    }
  ],

  kiln_chambers: [
    { id: "CH-01", chamberNo: "Chamber 01", capacity: 25000, loaded: 23500, status: "Firing", tempC: 850, fuelUsedTons: 2.5, operator: "Ramesh Kumar", durationHours: 48 },
    { id: "CH-02", chamberNo: "Chamber 02", capacity: 25000, loaded: 24000, status: "Cooling", tempC: 320, fuelUsedTons: 2.6, operator: "Suresh Babu", durationHours: 36 },
    { id: "CH-03", chamberNo: "Chamber 03", capacity: 25000, loaded: 22000, status: "Ready", tempC: 45, fuelUsedTons: 2.4, operator: "Mahesh Naidu", durationHours: 60 },
    { id: "CH-04", chamberNo: "Chamber 04", capacity: 25000, loaded: 18000, status: "Loading", tempC: 30, fuelUsedTons: 0.0, operator: "Ramesh Kumar", durationHours: 12 },
    { id: "CH-05", chamberNo: "Chamber 05", capacity: 25000, loaded: 0, status: "Empty", tempC: 28, fuelUsedTons: 0.0, operator: "Unassigned", durationHours: 0 },
    { id: "CH-06", chamberNo: "Chamber 06", capacity: 25000, loaded: 0, status: "Maintenance", tempC: 28, fuelUsedTons: 0.0, operator: "Maintenance Crew", durationHours: 0 }
  ],

  inventory: {
    rawMaterials: [
      { name: "Raw Clay", quantity: 120, unit: "Tons", minThreshold: 30 },
      { name: "Coal / Fuel", quantity: 18.5, unit: "Tons", minThreshold: 5 },
      { name: "Fly Ash", quantity: 45, unit: "Tons", minThreshold: 10 },
      { name: "Sand", quantity: 60, unit: "Tons", minThreshold: 15 },
      { name: "Water Supply", quantity: 50000, unit: "Liters", minThreshold: 10000 }
    ],
    finishedStock: {
      readyBricks: 85000,
      reservedBricks: 20000,
      availableBricks: 65000,
      damagedBricks: 2300
    }
  },

  vehicles: [
    { id: "VEH-01", regNo: "AP-26-TA-8899", type: "Heavy 10-Wheeler Truck", driverName: "Mahesh Naidu", driverPhone: "+91 97000 11223", capacityBricks: 10000, status: "Assigned" },
    { id: "VEH-02", regNo: "AP-26-TB-1234", type: "Eicher 6-Wheeler", driverName: "Venkatesh P", driverPhone: "+91 96111 22334", capacityBricks: 5000, status: "Out for Delivery" },
    { id: "VEH-03", regNo: "AP-26-TC-9900", type: "Heavy 10-Wheeler Truck", driverName: "Koti Reddy", driverPhone: "+91 95222 33445", capacityBricks: 10000, status: "Available" }
  ],

  customers: [
    { id: "CUST-001", name: "Ravi Builders & Infra", category: "Builder", phone: "+91 98765 43210", email: "ravi@ravibuilders.com", gstin: "37AAAAA0000A1Z5", location: "Nellore", totalOrders: 5, totalSpent: 420000, outstandingBalance: 41500 },
    { id: "CUST-002", name: "Kumar Constructions", category: "Contractor", phone: "+91 91234 56789", email: "contact@kumarconst.in", gstin: "37BBBBB1111B2Z6", location: "Gudur", totalOrders: 3, totalSpent: 185000, outstandingBalance: 0 },
    { id: "CUST-003", name: "ABC Developers Pvt Ltd", category: "Real Estate Company", phone: "+91 99887 76655", email: "info@abcdev.com", gstin: "37CCCCC2222C3Z7", location: "Kavali", totalOrders: 8, totalSpent: 980000, outstandingBalance: 0 },
    { id: "CUST-004", name: "Sri Lakshmi Hardware", category: "Hardware Shop", phone: "+91 94400 55667", email: "srilakshmi@hardware.com", gstin: "37DDDDD3333D4Z8", location: "Naidupeta", totalOrders: 12, totalSpent: 650000, outstandingBalance: 25000 }
  ],

  workers: [
    { id: "WRK-01", name: "Ramesh Kumar", role: "Kiln Master / Operator", phone: "+91 98111 00001", shift: "Day Shift", dailyWage: 850, attendanceThisMonth: 14, assignedArea: "Kiln Chamber 01 & 03" },
    { id: "WRK-02", name: "Suresh Babu", role: "Moulding Specialist", phone: "+91 98111 00002", shift: "Day Shift", dailyWage: 750, attendanceThisMonth: 13, assignedArea: "Moulding Shed A" },
    { id: "WRK-03", name: "Mahesh Naidu", role: "Transport & Dispatch Driver", phone: "+91 97000 11223", shift: "Flexible", dailyWage: 900, attendanceThisMonth: 14, assignedArea: "Vehicle AP-26-TA-8899" },
    { id: "WRK-04", name: "Laxman Rao", role: "Clay Mixing & Loader", phone: "+91 98111 00004", shift: "Night Shift", dailyWage: 700, attendanceThisMonth: 12, assignedArea: "Raw Clay Processing" }
  ],

  reviews: [
    { id: "REV-01", author: "Ravi Builders", rating: 5, comment: "Top quality red clay bricks with zero breakage during transport. Delivered on schedule to our site.", project: "Green Park Commercial Complex", date: "2026-08-01" },
    { id: "REV-02", author: "Kumar Constructions", rating: 5, comment: "Fly ash bricks were perfectly uniform in size. Saved us 15% on mortar cost!", project: "Residential Villa Project", date: "2026-07-28" },
    { id: "REV-03", author: "Sri Lakshmi Hardware", rating: 4.8, comment: "Best bulk price in Nellore region. Customer support is very prompt on WhatsApp.", project: "Dealer Supply", date: "2026-07-20" }
  ],

  adminUser: {
    username: "syamratnam123@gmail.com",
    email: "syamratnam123@gmail.com",
    password: "Syam@1417",
    name: "Syam Ratnam",
    role: "SUPER_ADMIN"
  }
};

// Seed LocalStore if empty
function initializeSeedData() {
  Object.keys(SEED_DATA).forEach(key => {
    const existing = window.localStore.getItem(key);
    if (!existing || (Array.isArray(existing) && existing.length === 0) || key === 'adminUser') {
      window.localStore.setItem(key, SEED_DATA[key]);
    }
  });
}

// Call seed init
initializeSeedData();
