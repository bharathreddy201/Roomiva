const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createFloorSchema } = require('../validators/hostel');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List floors for a hostel
router.get('/hostel/:hostelId', authenticate, async (req, res) => {
  try {
    const floors = await prisma.floor.findMany({
      where: { hostelId: req.params.hostelId },
      include: {
        rooms: {
          include: { _count: { select: { beds: true } } },
        },
      },
      orderBy: { number: 'asc' },
    });
    res.json(floors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create floor
router.post('/', authenticate, authorize('OWNER', 'SUPER_ADMIN', 'WARDEN'), validate(createFloorSchema), async (req, res) => {
  try {
    const floor = await prisma.floor.create({
      data: req.validatedBody,
    });
    await logActivity(req.user.id, 'CREATE', 'Floor', floor.id, `Created floor: ${floor.name}`);
    res.status(201).json(floor);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Floor number already exists for this hostel' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update floor
router.put('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN', 'WARDEN'), async (req, res) => {
  try {
    const { name } = req.body;
    const floor = await prisma.floor.update({
      where: { id: req.params.id },
      data: { name },
    });
    res.json(floor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete floor
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await prisma.floor.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Floor', req.params.id, 'Deleted floor');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
