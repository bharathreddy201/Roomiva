const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createComplaintSchema, updateComplaintSchema } = require('../validators/tenant');
const { paginate, paginatedResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List complaints
router.get('/', authenticate, async (req, res) => {
  try {
    const { skip, take, page, limit } = paginate(req.query);
    const where = {};

    if (req.query.hostelId) where.hostelId = req.query.hostelId;
    if (req.query.status) where.status = req.query.status;
    if (req.query.priority) where.priority = req.query.priority;

    if (req.user.role === 'TENANT') {
      where.raisedById = req.user.id;
    } else if (req.user.role === 'STAFF') {
      where.assignedToId = req.user.id;
    }

    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        skip,
        take,
        include: {
          raisedBy: { select: { id: true, name: true, phone: true } },
          assignedTo: { select: { id: true, name: true, phone: true } },
          hostel: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.complaint.count({ where }),
    ]);

    res.json(paginatedResponse(complaints, total, page, limit));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get complaint by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: req.params.id },
      include: {
        raisedBy: { select: { id: true, name: true, phone: true } },
        assignedTo: { select: { id: true, name: true, phone: true } },
        hostel: { select: { id: true, name: true } },
      },
    });
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create complaint
router.post('/', authenticate, validate(createComplaintSchema), async (req, res) => {
  try {
    const complaint = await prisma.complaint.create({
      data: {
        ...req.validatedBody,
        raisedById: req.user.id,
      },
      include: {
        raisedBy: { select: { id: true, name: true } },
        hostel: { select: { id: true, name: true } },
      },
    });
    await logActivity(req.user.id, 'CREATE', 'Complaint', complaint.id, `Raised: ${complaint.title}`);
    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update complaint
router.put('/:id', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN', 'STAFF'), validate(updateComplaintSchema), async (req, res) => {
  try {
    const data = { ...req.validatedBody };
    if (data.status === 'RESOLVED') {
      data.resolvedAt = new Date();
    }
    const complaint = await prisma.complaint.update({
      where: { id: req.params.id },
      data,
    });
    await logActivity(req.user.id, 'UPDATE', 'Complaint', complaint.id, `Status: ${complaint.status}`);
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete complaint
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await prisma.complaint.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Complaint', req.params.id, 'Deleted complaint');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
