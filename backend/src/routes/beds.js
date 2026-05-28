const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createBedSchema } = require('../validators/hostel');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List beds for a room
router.get('/room/:roomId', authenticate, async (req, res) => {
  try {
    const beds = await prisma.bed.findMany({
      where: { roomId: req.params.roomId },
      include: {
        tenant: { include: { user: { select: { id: true, name: true, phone: true } } } },
      },
      orderBy: { number: 'asc' },
    });
    res.json(beds);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get bed by ID with history
router.get('/:id', authenticate, async (req, res) => {
  try {
    const bed = await prisma.bed.findUnique({
      where: { id: req.params.id },
      include: {
        room: { include: { floor: { include: { hostel: { select: { id: true, name: true } } } } } },
        tenant: { include: { user: { select: { id: true, name: true, phone: true } } } },
        history: { orderBy: { date: 'desc' }, take: 20 },
      },
    });
    if (!bed) return res.status(404).json({ error: 'Bed not found' });
    res.json(bed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create bed
router.post('/', authenticate, authorize('OWNER', 'SUPER_ADMIN', 'WARDEN'), validate(createBedSchema), async (req, res) => {
  try {
    const bed = await prisma.bed.create({ data: req.validatedBody });
    await logActivity(req.user.id, 'CREATE', 'Bed', bed.id, `Created bed ${bed.number}`);
    res.status(201).json(bed);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Bed number already exists in this room' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Allocate bed to tenant
router.post('/:id/allocate', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { tenantId } = req.body;
    const bed = await prisma.bed.findUnique({ where: { id: req.params.id } });

    if (!bed) return res.status(404).json({ error: 'Bed not found' });
    if (bed.status === 'OCCUPIED') return res.status(400).json({ error: 'Bed is already occupied' });

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { user: true },
    });
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });

    await prisma.$transaction([
      prisma.bed.update({ where: { id: req.params.id }, data: { status: 'OCCUPIED' } }),
      prisma.tenant.update({ where: { id: tenantId }, data: { bedId: req.params.id, checkInDate: new Date() } }),
      prisma.bedHistory.create({
        data: {
          bedId: req.params.id,
          tenantName: tenant.user.name,
          tenantPhone: tenant.user.phone,
          action: 'CHECK_IN',
        },
      }),
    ]);

    await logActivity(req.user.id, 'ALLOCATE', 'Bed', req.params.id, `Allocated to ${tenant.user.name}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Vacate bed
router.post('/:id/vacate', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const bed = await prisma.bed.findUnique({
      where: { id: req.params.id },
      include: { tenant: { include: { user: true } } },
    });

    if (!bed) return res.status(404).json({ error: 'Bed not found' });
    if (!bed.tenant) return res.status(400).json({ error: 'Bed has no tenant' });

    await prisma.$transaction([
      prisma.bed.update({ where: { id: req.params.id }, data: { status: 'AVAILABLE' } }),
      prisma.tenant.update({
        where: { id: bed.tenant.id },
        data: { bedId: null, checkOutDate: new Date(), isActive: false },
      }),
      prisma.bedHistory.create({
        data: {
          bedId: req.params.id,
          tenantName: bed.tenant.user.name,
          tenantPhone: bed.tenant.user.phone,
          action: 'CHECK_OUT',
        },
      }),
    ]);

    await logActivity(req.user.id, 'VACATE', 'Bed', req.params.id, `Vacated by ${bed.tenant.user.name}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Transfer bed
router.post('/:id/transfer', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { newBedId } = req.body;
    const oldBed = await prisma.bed.findUnique({
      where: { id: req.params.id },
      include: { tenant: { include: { user: true } } },
    });

    if (!oldBed || !oldBed.tenant) return res.status(400).json({ error: 'Source bed has no tenant' });

    const newBed = await prisma.bed.findUnique({ where: { id: newBedId } });
    if (!newBed || newBed.status === 'OCCUPIED') {
      return res.status(400).json({ error: 'Target bed is not available' });
    }

    await prisma.$transaction([
      prisma.bed.update({ where: { id: req.params.id }, data: { status: 'AVAILABLE' } }),
      prisma.bed.update({ where: { id: newBedId }, data: { status: 'OCCUPIED' } }),
      prisma.tenant.update({ where: { id: oldBed.tenant.id }, data: { bedId: newBedId } }),
      prisma.bedHistory.create({
        data: {
          bedId: req.params.id,
          tenantName: oldBed.tenant.user.name,
          tenantPhone: oldBed.tenant.user.phone,
          action: 'TRANSFER',
        },
      }),
      prisma.bedHistory.create({
        data: {
          bedId: newBedId,
          tenantName: oldBed.tenant.user.name,
          tenantPhone: oldBed.tenant.user.phone,
          action: 'TRANSFER',
        },
      }),
    ]);

    await logActivity(req.user.id, 'TRANSFER', 'Bed', req.params.id, `Transferred ${oldBed.tenant.user.name} to ${newBed.number}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete bed
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const bed = await prisma.bed.findUnique({ where: { id: req.params.id }, include: { tenant: true } });
    if (bed && bed.tenant) {
      return res.status(400).json({ error: 'Cannot delete an occupied bed' });
    }
    await prisma.bed.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Bed', req.params.id, 'Deleted bed');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
