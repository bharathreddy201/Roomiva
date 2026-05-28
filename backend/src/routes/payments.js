const express = require('express');
const prisma = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createPaymentSchema, updatePaymentSchema } = require('../validators/tenant');
const { paginate, paginatedResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List payments
router.get('/', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { skip, take, page, limit } = paginate(req.query);
    const where = {};

    if (req.query.tenantId) where.tenantId = req.query.tenantId;
    if (req.query.status) where.status = req.query.status;
    if (req.query.month) where.month = req.query.month;
    if (req.query.year) where.year = parseInt(req.query.year);

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take,
        include: {
          tenant: {
            include: {
              user: { select: { id: true, name: true, phone: true } },
              bed: { include: { room: { select: { number: true } } } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.count({ where }),
    ]);

    res.json(paginatedResponse(payments, total, page, limit));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get payment by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const payment = await prisma.payment.findUnique({
      where: { id: req.params.id },
      include: {
        tenant: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
          },
        },
      },
    });
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create payment (manual entry)
router.post('/', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), validate(createPaymentSchema), async (req, res) => {
  try {
    const data = req.validatedBody;
    const payment = await prisma.payment.create({
      data: {
        ...data,
        status: 'PAID',
        paidAt: new Date(),
        ...(data.dueDate ? { dueDate: new Date(data.dueDate) } : {}),
      },
      include: {
        tenant: { include: { user: { select: { name: true, phone: true } } } },
      },
    });

    await logActivity(req.user.id, 'CREATE', 'Payment', payment.id,
      `Payment ₹${payment.amount} from ${payment.tenant.user.name}`);
    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update payment
router.put('/:id', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), validate(updatePaymentSchema), async (req, res) => {
  try {
    const payment = await prisma.payment.update({
      where: { id: req.params.id },
      data: {
        ...req.validatedBody,
        ...(req.validatedBody.status === 'PAID' ? { paidAt: new Date() } : {}),
      },
    });
    await logActivity(req.user.id, 'UPDATE', 'Payment', payment.id, 'Updated payment');
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant payment summary
router.get('/tenant/:tenantId/summary', authenticate, async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { tenantId: req.params.tenantId },
      orderBy: { createdAt: 'desc' },
    });

    const totalPaid = payments.filter((p) => p.status === 'PAID').reduce((sum, p) => sum + p.amount, 0);
    const totalPending = payments.filter((p) => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0);
    const totalOverdue = payments.filter((p) => p.status === 'OVERDUE').reduce((sum, p) => sum + p.amount, 0);

    res.json({ totalPaid, totalPending, totalOverdue, payments });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete payment
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await prisma.payment.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Payment', req.params.id, 'Deleted payment');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
