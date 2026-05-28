const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Dashboard analytics
router.get('/dashboard', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const hostelFilter = req.user.role === 'OWNER' ? { ownerId: req.user.id } : {};

    const hostels = await prisma.hostel.findMany({
      where: hostelFilter,
      include: {
        floors: {
          include: {
            rooms: {
              include: {
                beds: true,
              },
            },
          },
        },
      },
    });

    let totalBeds = 0;
    let occupiedBeds = 0;
    let totalRooms = 0;

    hostels.forEach((hostel) => {
      hostel.floors.forEach((floor) => {
        totalRooms += floor.rooms.length;
        floor.rooms.forEach((room) => {
          totalBeds += room.beds.length;
          occupiedBeds += room.beds.filter((b) => b.status === 'OCCUPIED').length;
        });
      });
    });

    const activeTenants = await prisma.tenant.count({ where: { isActive: true } });
    const openComplaints = await prisma.complaint.count({
      where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
    });

    const now = new Date();
    const currentMonth = now.toLocaleString('en', { month: 'long' });
    const currentYear = now.getFullYear();

    const monthPayments = await prisma.payment.aggregate({
      where: { month: currentMonth, year: currentYear, status: 'PAID' },
      _sum: { amount: true },
    });

    const pendingPayments = await prisma.payment.aggregate({
      where: { status: { in: ['PENDING', 'OVERDUE'] } },
      _sum: { amount: true },
    });

    res.json({
      totalHostels: hostels.length,
      totalRooms,
      totalBeds,
      occupiedBeds,
      vacantBeds: totalBeds - occupiedBeds,
      occupancyRate: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
      activeTenants,
      openComplaints,
      monthlyRevenue: monthPayments._sum.amount || 0,
      pendingDues: pendingPayments._sum.amount || 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Occupancy by hostel
router.get('/occupancy', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const hostelFilter = req.user.role === 'OWNER' ? { ownerId: req.user.id } : {};

    const hostels = await prisma.hostel.findMany({
      where: hostelFilter,
      include: {
        floors: {
          include: {
            rooms: { include: { beds: true } },
          },
        },
      },
    });

    const occupancy = hostels.map((hostel) => {
      let total = 0;
      let occupied = 0;
      hostel.floors.forEach((floor) => {
        floor.rooms.forEach((room) => {
          total += room.beds.length;
          occupied += room.beds.filter((b) => b.status === 'OCCUPIED').length;
        });
      });
      return {
        hostelId: hostel.id,
        hostelName: hostel.name,
        totalBeds: total,
        occupiedBeds: occupied,
        vacantBeds: total - occupied,
        rate: total > 0 ? Math.round((occupied / total) * 100) : 0,
      };
    });

    res.json(occupancy);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Revenue stats
router.get('/revenue', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const payments = await prisma.payment.findMany({
      where: { year, status: 'PAID' },
    });

    const monthlyRevenue = {};
    payments.forEach((p) => {
      monthlyRevenue[p.month] = (monthlyRevenue[p.month] || 0) + p.amount;
    });

    res.json({ year, monthlyRevenue });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complaint analytics
router.get('/complaints', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const [open, inProgress, resolved, closed] = await Promise.all([
      prisma.complaint.count({ where: { status: 'OPEN' } }),
      prisma.complaint.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.complaint.count({ where: { status: 'RESOLVED' } }),
      prisma.complaint.count({ where: { status: 'CLOSED' } }),
    ]);

    res.json({
      total: open + inProgress + resolved + closed,
      open,
      inProgress,
      resolved,
      closed,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
