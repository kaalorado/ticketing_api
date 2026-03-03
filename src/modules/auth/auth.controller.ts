import { Request, Response } from 'express';
import { registerSchema, LoginSchema } from './auth.validator.js';
import {
  registerUser,
  loginUser,
  refreshAccessToken,
} from './auth.service.js';

// REGISTER 
export async function register(req: Request, res: Response) {
  try {
    const payload = registerSchema.parse(req.body);

    const user = await registerUser(payload);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: user,
    });
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Registration failed',
    });
  }
}

// LOGIN 
export async function login(req: Request, res: Response) {
  const parsed = LoginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      errors: parsed.error.flatten(),
    });
  }

  try {
    const result = await loginUser(parsed.data);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (err: any) {
    return res.status(401).json({
      success: false,
      message: err.message || 'Invalid credentials',
    });
  }
}

//REFRESH 
export async function refresh(req: Request, res: Response) {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: 'Refresh token required',
    });
  }

  try {
    const accessToken = await refreshAccessToken(refreshToken);

    return res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token',
    });
  }
}


// LOGOUT
export async function logout(req: Request, res: Response) {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: 'Refresh token required',
    });
  }

  try {
    // delete token from DB
    const result = await pool.query(
      `
      DELETE FROM refresh_tokens
      WHERE token = $1
      `,
      [refreshToken]
    );

    if (result.rowCount === 0) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Logout failed',
    });
  }
}
