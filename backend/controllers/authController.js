const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { config } = require('../config/env');
const authService = require('../services/authService');

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
    secure: config.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone, studentId, departmentId, year, section } = req.body;

  const result = await authService.registerStudent({
    fullName,
    email,
    password,
    phone,
    studentId,
    departmentId,
    year,
    section,
  });

  res.cookie('campusconnect_token', result.token, getCookieOptions());

  return sendSuccess(res, 201, 'Student registered successfully', {
    user: result.user,
    profile: result.profile,
    token: result.token,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });

  res.cookie('campusconnect_token', result.token, getCookieOptions());

  return sendSuccess(res, 200, 'Login successful', {
    user: result.user,
    profile: result.profile,
    token: result.token,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await authService.getLinkedProfile(req.user);
  return sendSuccess(res, 200, 'Authenticated user profile fetched', {
    user: req.user,
    profile,
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('campusconnect_token', {
    httpOnly: true,
    sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
    secure: config.nodeEnv === 'production',
  });

  return sendSuccess(
    res,
    200,
    'Logged out successfully. Client cookie cleared (discard any stored bearer token on the client).'
  );
});

module.exports = {
  register,
  login,
  getMe,
  logout,
};
