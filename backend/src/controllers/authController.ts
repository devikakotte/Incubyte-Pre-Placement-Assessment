import { NextFunction, Request, Response } from 'express';
import { getUserProfile, loginUser, registerUser } from '../services/authService';
import { LoginInput, RegisterInput } from '../validators/authValidators';

export async function register(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { user, token } = await registerUser(req.body);
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user, token }
    });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request<unknown, unknown, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { user, token } = await loginUser(req.body);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user, token }
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // req.user is guaranteed by the `authenticate` middleware.
    const user = await getUserProfile(req.user!.userId);
    res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}
