const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().optional(),
  phone: z.string().min(10).max(15),
  password: z.string().min(6).max(100),
  role: z.enum(['OWNER', 'WARDEN', 'STAFF', 'TENANT']).optional(),
});

const loginSchema = z.object({
  phone: z.string().min(10).max(15),
  password: z.string().min(1),
});

const otpRequestSchema = z.object({
  phone: z.string().min(10).max(15),
});

const otpVerifySchema = z.object({
  phone: z.string().min(10).max(15),
  otp: z.string().length(6),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

module.exports = {
  registerSchema,
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  refreshTokenSchema,
};
