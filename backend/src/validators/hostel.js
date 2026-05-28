const { z } = require('zod');

const createHostelSchema = z.object({
  name: z.string().min(2).max(200),
  address: z.string().min(5).max(500),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  pincode: z.string().min(6).max(6),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  description: z.string().optional(),
  amenities: z.array(z.string()).optional(),
});

const updateHostelSchema = createHostelSchema.partial();

const createFloorSchema = z.object({
  name: z.string().min(1).max(100),
  number: z.number().int().min(0),
  hostelId: z.string().uuid(),
});

const createRoomSchema = z.object({
  number: z.string().min(1).max(50),
  sharingType: z.number().int().min(1).max(12),
  rentPerBed: z.number().positive(),
  amenities: z.array(z.string()).optional(),
  floorId: z.string().uuid(),
});

const updateRoomSchema = z.object({
  number: z.string().min(1).max(50).optional(),
  sharingType: z.number().int().min(1).max(12).optional(),
  rentPerBed: z.number().positive().optional(),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'BLOCKED']).optional(),
  amenities: z.array(z.string()).optional(),
});

const createBedSchema = z.object({
  number: z.string().min(1).max(50),
  roomId: z.string().uuid(),
});

module.exports = {
  createHostelSchema,
  updateHostelSchema,
  createFloorSchema,
  createRoomSchema,
  updateRoomSchema,
  createBedSchema,
};
