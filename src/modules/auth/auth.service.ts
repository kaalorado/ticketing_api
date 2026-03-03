import pool from '../../config/db';
import type { RegisterInput } from './auth.validator';
import { hashPassword } from '../../shared/utils/password';

import { LoginInput } from './auth.validator.js';
import { comparePassword } from '../../shared/utils/password.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../shared/utils/jwt.js';



export async function registerUser(data: RegisterInput) {
  const { full_name, email, password, role } = data;

  // check existing user
  const existing = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email.toLowerCase()]
  );

  if (existing.rowCount) {
    throw new Error('Email already registered');
  }

  const passwordHash = await hashPassword(password);

  const result = await pool.query(
    `
    INSERT INTO users (full_name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, full_name, email, role, created_at
    `,
    [
      full_name,
      email.toLowerCase(),
      passwordHash,
      role ?? 'USER',
    ]
  );

  return result.rows[0];
}

//login
//find user
export async function loginUser(data: LoginInput) {
  const { email, password } = data;

  const result = await pool.query(
    `
    SELECT id, full_name, email, password_hash, role
    FROM users
    WHERE email = $1
    `,
    [email.toLowerCase()]
  );

  
  const user = result.rows[0];

  if (!user) {
    throw new Error('Invalid email or password');
  }
  //compare password
  const isMatch = await comparePassword(password, user.password_hash);

  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  //generating access token
  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
  });
  //generating refresh token
  const refreshToken = signRefreshToken({
    userId: user.id,
  });

  //store token in DB
  await pool.query(
    `
    INSERT INTO refresh_tokens (user_id, token, expires_at)
    VALUES ($1, $2, NOW() + INTERVAL '7 days')
    `,
    [user.id, refreshToken]
  );

  return {
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
}


//refresh service logic

export async function refreshAccessToken(refreshToken: string) {
  const decoded = verifyRefreshToken(refreshToken);

  // fetch user from DB
  const userResult = await pool.query(
    "SELECT id, role FROM users WHERE id = $1",
    [decoded.userId]
  );

  if (userResult.rows.length === 0) {
    throw new Error("User not found");
  }

  const user = userResult.rows[0];

  const newAccessToken = signAccessToken({
    userId: user.id,     
    role: user.role,
  });

  return newAccessToken;
}
