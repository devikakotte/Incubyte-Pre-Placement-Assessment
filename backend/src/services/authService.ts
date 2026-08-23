import { query } from '../config/db';
import { AppError } from '../utils/AppError';
import { toPublicUser } from '../utils/mappers';
import { comparePassword, hashPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { PublicUser, UserRow } from '../types';
import { LoginInput, RegisterInput } from '../validators/authValidators';

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  const existing = await query<UserRow>('SELECT id FROM users WHERE email = $1', [
    input.email
  ]);

  if (existing.rowCount && existing.rowCount > 0) {
    throw AppError.conflict('An account with this email already exists');
  }

  const passwordHash = await hashPassword(input.password);

  // Role comes from the validated register form (CUSTOMER or ADMIN,
  // defaulting to CUSTOMER). See the security note in authValidators.ts —
  // self-service admin sign-up is a deliberate, demo-appropriate choice.
  // The `npm run create:admin` script remains available as an alternative
  // way to provision an admin directly against the database.
  const result = await query<UserRow>(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, password_hash, role, created_at, updated_at`,
    [input.name, input.email, passwordHash, input.role]
  );

  const user = result.rows[0];
  const token = signToken({ userId: user.id, role: user.role });

  return { user: toPublicUser(user), token };
}

export async function getUserProfile(userId: number): Promise<PublicUser> {
  const result = await query<UserRow>('SELECT * FROM users WHERE id = $1', [userId]);
  const user = result.rows[0];

  if (!user) {
    throw AppError.notFound('User not found');
  }

  return toPublicUser(user);
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
  const result = await query<UserRow>('SELECT * FROM users WHERE email = $1', [
    input.email
  ]);

  const user = result.rows[0];

  // Same error message for "no such user" and "wrong password" so we
  // never reveal which part of the credentials was incorrect.
  if (!user) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const passwordMatches = await comparePassword(input.password, user.password_hash);

  if (!passwordMatches) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const token = signToken({ userId: user.id, role: user.role });

  return { user: toPublicUser(user), token };
}
