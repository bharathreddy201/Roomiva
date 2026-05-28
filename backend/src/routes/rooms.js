const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createRoomSchema, updateRoomSchema } = require('../validators/hostel');
const { paginate, paginatedResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List rooms for a floor
router.get('/floor/:floorId', authenticate, async (req, res) => {
  try {
    const { skip, take, page, limit } = paginate(req.query);
    const where = { floorId: req.params.floorId };

    if (req.query.status) {
      where.status = req.query.status;
    }

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        skip,
        take,
        include: {
          beds: {
            include: {
              tenant: { include: { user: { select: { id: true, name: true, phone: true } } } },
            },
          },
        },
        orderBy: { number: 'asc' },
      }),
      prisma.room.count({ where }),
    ]);

    res.json(paginatedResponse(rooms, total, page, limit));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get room by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const room = await prisma.room.findUnique({
      where: { id: req.params.id },
      include: {
        floor: { include: { hostel: { select: { id: true, name: true } } } },
        beds: {
          include: {
            tenant: { include: { user: { select: { id: true, name: true, phone: true } } } },
          },
        },
      },
    });
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create room
router.post('/', authenticate, authorize('OWNER', 'SUPER_ADMIN', 'WARDEN'), validate(createRoomSchema), async (req, res) => {
  try {
    const { number, sharingType, rentPerBed, amenities, floorId } = req.validatedBody;

    const room = await prisma.room.create({
      data: { number, sharingType, rentPerBed, amenities: amenities || [], floorId },
    });

    // Auto-create beds based on sharing type
    const beds = [];
    for (let i = 1; i <= sharingType; i++) {
      beds.push({ number: `${number}-B${i}`, roomId: room.id });
    }
    await prisma.bed.createMany({ data: beds });

    const fullRoom = await prisma.room.findUnique({
      where: { id: room.id },
      include: { beds: true },
    });

    await logActivity(req.user.id, 'CREATE', 'Room', room.id, `Created room ${number} with ${sharingType} beds`);
    res.status(201).json(fullRoom);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Room number already exists on this floor' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update room
router.put('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN', 'WARDEN'), validate(updateRoomSchema), async (req, res) => {
  try {
    const room = await prisma.room.update({
      where: { id: req.params.id },
      data: req.validatedBody,
      include: { beds: true },
    });
    await logActivity(req.user.id, 'UPDATE', 'Room', room.id, `Updated room ${room.number}`);
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete room
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await prisma.room.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Room', req.params.id, 'Deleted room');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
