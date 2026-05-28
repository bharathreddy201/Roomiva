const express = require('express');
const prisma = require('../config/database');
const bcrypt = require('bcryptjs');
const { authenticate, authorize } = require('../middleware/auth');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List staff for hostel
router.get('/hostel/:hostelId', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const staff = await prisma.staffMember.findMany({
      where: { hostelId: req.params.hostelId },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true, isActive: true } },
      },
    });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add staff member
router.post('/', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { name, phone, email, hostelId, position } = req.body;

    const passwordHash = await bcrypt.hash(phone.slice(-6), 10);
    const user = await prisma.user.create({
      data: { name, phone, email, passwordHash, role: 'STAFF' },
    });

    const staff = await prisma.staffMember.create({
      data: { userId: user.id, hostelId, position },
      include: { user: { select: { id: true, name: true, phone: true } } },
    });

    await logActivity(req.user.id, 'CREATE', 'Staff', staff.id, `Added staff: ${name}`);
    res.status(201).json(staff);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'User with this phone already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update staff
router.put('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { position } = req.body;
    const staff = await prisma.staffMember.update({
      where: { id: req.params.id },
      data: { position },
      include: { user: { select: { id: true, name: true, phone: true } } },
    });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove staff
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await prisma.staffMember.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Staff', req.params.id, 'Removed staff');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
