const express = require('express');
const prisma = require('../config/database');
const bcrypt = require('bcryptjs');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createTenantSchema, updateTenantSchema } = require('../validators/tenant');
const { paginate, paginatedResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');

const router = express.Router();

// List tenants
router.get('/', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { skip, take, page, limit } = paginate(req.query);
    const search = req.query.search
      ? { user: { OR: [{ name: { contains: req.query.search, mode: 'insensitive' } }, { phone: { contains: req.query.search } }] } }
      : {};

    const where = {
      ...search,
      ...(req.query.active !== undefined ? { isActive: req.query.active === 'true' } : {}),
    };

    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        where,
        skip,
        take,
        include: {
          user: { select: { id: true, name: true, phone: true, email: true } },
          bed: { include: { room: { include: { floor: { include: { hostel: { select: { id: true, name: true } } } } } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.tenant.count({ where }),
    ]);

    res.json(paginatedResponse(tenants, total, page, limit));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true, avatar: true } },
        bed: { include: { room: { include: { floor: { include: { hostel: { select: { id: true, name: true } } } } } } } },
        payments: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create tenant
router.post('/', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), validate(createTenantSchema), async (req, res) => {
  try {
    const { name, phone, email, bedId, ...tenantData } = req.validatedBody;

    // Create user for tenant
    const passwordHash = await bcrypt.hash(phone.slice(-6), 10);
    const user = await prisma.user.create({
      data: { name, phone, email, passwordHash, role: 'TENANT' },
    });

    // Create tenant profile
    const tenant = await prisma.tenant.create({
      data: {
        userId: user.id,
        bedId,
        ...tenantData,
        ...(bedId ? { checkInDate: new Date() } : {}),
      },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        bed: true,
      },
    });

    // Update bed status if allocated
    if (bedId) {
      await prisma.bed.update({ where: { id: bedId }, data: { status: 'OCCUPIED' } });
      await prisma.bedHistory.create({
        data: { bedId, tenantName: name, tenantPhone: phone, action: 'CHECK_IN' },
      });
    }

    await logActivity(req.user.id, 'CREATE', 'Tenant', tenant.id, `Added tenant: ${name}`);
    res.status(201).json(tenant);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'User with this phone or email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update tenant
router.put('/:id', authenticate, authorize('OWNER', 'WARDEN', 'SUPER_ADMIN'), validate(updateTenantSchema), async (req, res) => {
  try {
    const { name, phone, email, ...tenantData } = req.validatedBody;
    const tenant = await prisma.tenant.findUnique({ where: { id: req.params.id } });
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });

    if (name || phone || email) {
      await prisma.user.update({
        where: { id: tenant.userId },
        data: { ...(name && { name }), ...(phone && { phone }), ...(email && { email }) },
      });
    }

    const updated = await prisma.tenant.update({
      where: { id: req.params.id },
      data: tenantData,
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        bed: true,
      },
    });

    await logActivity(req.user.id, 'UPDATE', 'Tenant', req.params.id, 'Updated tenant');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete tenant
router.delete('/:id', authenticate, authorize('OWNER', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const tenant = await prisma.tenant.findUnique({ where: { id: req.params.id } });
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });

    if (tenant.bedId) {
      await prisma.bed.update({ where: { id: tenant.bedId }, data: { status: 'AVAILABLE' } });
    }

    await prisma.tenant.delete({ where: { id: req.params.id } });
    await logActivity(req.user.id, 'DELETE', 'Tenant', req.params.id, 'Deleted tenant');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
