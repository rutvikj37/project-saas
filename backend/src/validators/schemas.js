const { z } = require('zod');

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  email: z.string().trim().email('Valid email is required').max(180).toLowerCase(),
  mobile: z.string().trim().min(8, 'Valid mobile number is required').max(20),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  confirmPassword: z.string(),
  collegeName: z.string().trim().min(2, 'College name is required').max(255),
  course: z.string().trim().min(2, 'Course is required').max(100),
  academicYear: z.string().trim().min(1, 'Academic year is required').max(50),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const verifyEmailSchema = z.object({
  token: z.string().min(10, 'Verification token is required'),
});

const createOrderSchema = z.object({
  projectId: z.number().int().positive().optional(),
  packageId: z.number().int().positive().optional(),
  fromCart: z.boolean().optional(),
  couponCode: z.string().trim().max(50).optional().nullable(),
  billingName: z.string().trim().min(2).max(150).optional(),
  billingEmail: z.string().trim().email().optional(),
  billingMobile: z.string().trim().max(20).optional(),
  billingState: z.string().trim().max(100).optional(),
  billingAddress: z.string().trim().max(500).optional(),
});

const verifyPaymentSchema = z.object({
  orderId: z.number().int().positive(),
  razorpayOrderId: z.string().min(3),
  razorpayPaymentId: z.string().min(3),
  razorpaySignature: z.string().min(10),
});

const consultationBookingSchema = z.object({
  visitorName: z.string().trim().min(2).max(150),
  visitorEmail: z.string().trim().email().toLowerCase(),
  visitorMobile: z.string().trim().min(8).max(20),
  collegeName: z.string().trim().max(255).optional().nullable(),
  course: z.string().trim().max(100).optional().nullable(),
  projectId: z.coerce.number().int().positive().optional().nullable(),
  languageId: z.coerce.number().int().positive().optional().nullable(),
  slotId: z.coerce.number().int().positive().optional().nullable(),
  orderItemId: z.coerce.number().int().positive().optional().nullable(),
  consultationType: z.enum([
    'PROJECT_EXPLANATION',
    'SOURCE_CODE_WALKTHROUGH',
    'PROJECT_INSTALLATION',
    'DATABASE_EXPLANATION',
    'TECHNICAL_ISSUE_ASSISTANCE',
    'CUSTOMIZATION_GUIDANCE',
    'VIVA_PREPARATION',
  ]),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Preferred date must be YYYY-MM-DD'),
  preferredTime: z.string().trim().min(2).max(30),
  message: z.string().trim().max(2000).optional().nullable(),
});

const supportTicketSchema = z.object({
  projectId: z.coerce.number().int().positive().optional().nullable(),
  category: z.enum(['PAYMENT', 'PROJECT_DOWNLOAD', 'SOURCE_CODE', 'DOCUMENTATION', 'PPT', 'INSTALLATION', 'CONSULTATION', 'OTHER']),
  subject: z.string().trim().min(4).max(255),
  description: z.string().trim().min(10).max(5000),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email(),
  mobile: z.string().trim().min(8).max(20).optional(),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(3000),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  createOrderSchema,
  verifyPaymentSchema,
  consultationBookingSchema,
  supportTicketSchema,
  contactSchema,
};
