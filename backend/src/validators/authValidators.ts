import { z } from 'zod';

// Password requirements: minimum 8 characters, at least one letter and
// one number. Kept intentionally simple and explainable in a README.
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Za-z]/, 'Password must contain at least one letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters long'),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: passwordSchema,
  // The project explicitly requires a role picker on the sign-up form
  // (CUSTOMER vs ADMIN) rather than a separate admin-provisioning script.
  // Defaults to CUSTOMER when omitted.
  //
  // ⚠️ Security note: allowing self-service ADMIN sign-up is appropriate
  // for a demo / college-project / kata context, but is NOT a pattern you
  // would ship to a real production dealership — there, admin accounts
  // should be provisioned separately (invite, internal tooling, etc.),
  // never chosen by the registering user.
  role: z.enum(['CUSTOMER', 'ADMIN']).optional().default('CUSTOMER')
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
