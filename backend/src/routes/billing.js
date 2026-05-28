const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { RATE_PER_TENANT } = require('../config/constants');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// Get billing for owner
router.get('/', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'OWNER') {
      where.ownerId = req.user.id;
    }
    if (req.query.year) where.year = parseInt(req.query.year);

    const billings = await prisma.ownerBilling.findMany({
      where,
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
    res.json(billings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate monthly bill
router.post('/generate', authenticate, authorize('SUPER_ADMIN'), async (req, res) => {
  try {
    const { ownerId, month, year } = req.body;

    // Count active tenants for this owner
    const hostels = await prisma.hostel.findMany({
      where: { ownerId },
      include: {
        floors: {
          include: {
            rooms: {
              include: {
                beds: {
                  where: { status: 'OCCUPIED' },
                },
              },
            },
          },
        },
      },
    });

    let activeTenants = 0;
    hostels.forEach((hostel) => {
      hostel.floors.forEach((floor) => {
        floor.rooms.forEach((room) => {
          activeTenants += room.beds.length;
        });
      });
    });

    const totalAmount = activeTenants * RATE_PER_TENANT;

    const billing = await prisma.ownerBilling.upsert({
      where: { ownerId_month_year: { ownerId, month, year } },
      update: { activeTenants, totalAmount },
      create: { ownerId, month, year, activeTenants, ratePerTenant: RATE_PER_TENANT, totalAmount },
    });

    await logActivity(req.user.id, 'CREATE', 'Billing', billing.id,
      `Generated bill: ₹${totalAmount} (${activeTenants} tenants)`);
    res.json(billing);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark bill as paid
router.put('/:id/pay', authenticate, authorize('SUPER_ADMIN'), async (req, res) => {
  try {
    const billing = await prisma.ownerBilling.update({
      where: { id: req.params.id },
      data: { status: 'PAID', paidAt: new Date() },
    });
    await logActivity(req.user.id, 'UPDATE', 'Billing', billing.id, 'Marked bill as paid');
    res.json(billing);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get billing summary
router.get('/summary', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const where = {};
    if (req.user.role === 'OWNER') where.ownerId = req.user.id;

    const billings = await prisma.ownerBilling.findMany({ where });

    const totalBilled = billings.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalPaid = billings.filter((b) => b.status === 'PAID').reduce((sum, b) => sum + b.totalAmount, 0);
    const totalPending = billings.filter((b) => b.status !== 'PAID').reduce((sum, b) => sum + b.totalAmount, 0);

    res.json({ totalBilled, totalPaid, totalPending, count: billings.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
