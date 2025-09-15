process.env.JWT_TOKEN = 'test_jwt_secret';

jest.mock('bcrypt');
jest.mock('../models');
jest.mock('../utils/email', () => ({ sendOtpEmail: jest.fn() }));
jest.mock('../utils/otp', () => ({ generateOTP: () => '111111' }));

const jwt = require('jsonwebtoken');
jest.spyOn(jwt, 'sign').mockImplementation(() => 'mocked-jwt-token');

const { signup, verifyOtp, login } = require('../controller/authController');
const { Organization, Trial, Subscription } = require('../models');
const bcrypt = require('bcrypt');
const { sendOtpEmail } = require('../utils/email');
const { mockRes } = require('../utils/setupMocks');

describe('Auth Controller', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      body: {
        name: 'TestOrg',
        email: 'test@test.com',
        password: 'pass1234',
      },
    };
    res = mockRes();
  });

  it('should reject if org exists', async () => {
    Organization.findOne.mockResolvedValue({ email: 'test@test.com' });

    await signup(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Account already registered.' });
  });

  it('should signup with otp and send email', async () => {
    Organization.findOne.mockResolvedValue(null);
    Organization.create.mockResolvedValue({});
    bcrypt.hash.mockResolvedValue('hashedPassword123');

    await signup(req, res);

    expect(Organization.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'test@test.com',
        password: 'hashedPassword123',
        otp: '111111',
      })
    );
    expect(sendOtpEmail).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('verifyOtp should fail if no org found', async () => {
    Organization.findOne.mockResolvedValue(null);
    req.body = { email: 'x@test.com', otp: '111111' };

    await verifyOtp(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('login should fail if password is wrong', async () => {
    Organization.findOne.mockResolvedValue({
      email: 'test@test.com',
      isVerified: true,
      is_active: true,
      status: 'approved',
      password: 'hashedPassword',
    });
    bcrypt.compare.mockResolvedValue(false);

    req.body = {
      email: 'test@test.com',
      password: 'pass1234',
    };

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('login should succeed and return token', async () => {
    Organization.findOne.mockResolvedValue({
      organization_id: 1,
      email: 'test@test.com',
      isVerified: true,
      is_active: true,
      status: 'approved',
      password: 'hashedPassword',
    });

    bcrypt.compare.mockResolvedValue(true);
    Trial.findOne.mockResolvedValue({ status: 'Active', end_date: '2099-12-31' });
    Subscription.findOne.mockResolvedValue(null);

    req.body = {
      email: 'test@test.com',
      password: 'pass1234',
    };

    await login(req, res);

    expect(jwt.sign).toHaveBeenCalledWith(
      { organization_id: 1 },
      'test_jwt_secret',
      { expiresIn: '1d' }
    );

    expect(res.json).toHaveBeenCalledWith({
      message: 'Login successful',
      token: 'mocked-jwt-token',
    });
  });
});