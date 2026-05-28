const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createHostelSchema, updateHostelSchema } = require('../validators/hostel');
const { paginate, paginatedResponse, buildSearchFilter } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List hostels
router.get('/', authenticate, async (req, res) => {
  try {
    const { skip, take, page, limit } = paginate(req.query);
    const search = buildSearchFilter(req.query.search, ['name', 'city', 'address']);

    let where = { ...search };
    if (req.user.role === 'OWNER') {
      where.ownerId = req.user.id;
    } else if (req.user.role === 'WARDEN') {
      where.wardens = { some: { userId: req.user.id } };
    }

    const [hostels, total] = await Promise.all([
      prisma.hostel.findMany({
        where,
        skip,
        take,
        include: {
          _count: { select: { floors: true, complaints: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.hostel.count({ where }),
    ]);

    res.json(paginatedResponse(hostels, total, page, limit));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get hostel by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const hostel = await prisma.hostel.findUnique({
      where: { id: req.params.id },
      include: {
        owner: { select: { id: true, name: true, phone: true } },
        floors: {
          include: {
            rooms: {
              include: {
                beds: { include: { tenant: { include: { user: { select: { name: true, phone: true } } } } } },
              },
            },
          },
          orderBy: { number: 'asc' },
        },
        _count: { select: { floors: true, complaints: true, staffMembers: true } },
      },
    });

    if (!hostel) {
      return res.status(404).json({ error: 'Hostel not found' });
    }

    // Calculate occupancy
    let totalBeds = 0;
    let occupiedBeds = 0;
    hostel.floors.forEach((floor) => {
      floor.rooms.forEach((room) => {
        totalBeds += room.beds.length;
        occupiedBeds += room.beds.filter((b) => b.status === 'OCCUPIED').length;
      });
    });

    res.json({ ...hostel, occupancy: { totalBeds, occupiedBeds, vacantBeds: totalBeds - occupiedBeds } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create hostel
router.post('/', authenticate, authorize('OWNER', 'SUPER_ADMIN'), validate(createHostelSchema), async (req, res) => {
  try {
    const hostel = await prisma.hostel.create({
      data: { ...req.validatedBody, ownerId: req.user.id },
    });
    await logActivity(req.user.id, 'CREATE', 'Hostel', hostel.id, `Created hostel: ${hostel.name}`);
    res.status(201).json(hostel);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update hostel
router.put('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), validate(updateHostelSchema), async (req, res) => {
  try {
    const hostel = await prisma.hostel.update({
      where: { id: req.params.id },
      data: req.validatedBody,
    });
    await logActivity(req.user.id, 'UPDATE', 'Hostel', hostel.id, `Updated hostel: ${hostel.name}`);
    res.json(hostel);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete hostel
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await prisma.hostel.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Hostel', req.params.id, 'Deleted hostel');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
