const { z } = require('zod');

const createTenantSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(10).max(15),
  email: z.string().email().optional(),
  bedId: z.string().uuid().optional(),
  aadhaarNumber: z.string().optional(),
  panNumber: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
  permanentAddress: z.string().optional(),
  monthlyRent: z.number().positive().optional(),
  securityDeposit: z.number().min(0).optional(),
  notes: z.string().optional(),
});

const updateTenantSchema = createTenantSchema.partial();

const createPaymentSchema = z.object({
  tenantId: z.string().uuid(),
  amount: z.number().positive(),
  method: z.enum(['CASH', 'UPI', 'GOOGLE_PAY', 'PHONEPE', 'PAYTM', 'BANK_TRANSFER']),
  referenceNumber: z.string().optional(),
  month: z.string().min(1),
  year: z.number().int().min(2020),
  notes: z.string().optional(),
  dueDate: z.string().optional(),
});

const updatePaymentSchema = z.object({
  status: z.enum(['PAID', 'PENDING', 'OVERDUE', 'PARTIAL']).optional(),
  amount: z.number().positive().optional(),
  method: z.enum(['CASH', 'UPI', 'GOOGLE_PAY', 'PHONEPE', 'PAYTM', 'BANK_TRANSFER']).optional(),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

const createComplaintSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  hostelId: z.string().uuid(),
});

const updateComplaintSchema = z.object({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  assignedToId: z.string().uuid().optional().nullable(),
});

module.exports = {
  createTenantSchema,
  updateTenantSchema,
  createPaymentSchema,
  updatePaymentSchema,
  createComplaintSchema,
  updateComplaintSchema,
};
