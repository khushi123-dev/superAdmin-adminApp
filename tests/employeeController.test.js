const controller = require('../controller/employeeController');
const { Employee } = require('../models');
const { getIo } = require('../socket');
const { mockRes } = require('../utils/setupMocks');

const mockEmit = jest.fn();
jest.mock('../models');
jest.mock('../socket', () => ({
  getIo: () => ({ emit: mockEmit }),
}));

describe('Employee Controller', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      body: {
        email: 'e@t.com',
        password: 'Pass12345',
        name: 'Emp',
        phone: '1234567890',
        role: 'HR'
      },
      user: { organization_id: 5 }
    };
    res = mockRes();
  });

  it('should reject if email exists', async () => {
    Employee.findOne.mockResolvedValue({ email: 'e@t.com' });
    await controller.addEmployee(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Employee email already exists.' });
  });

  it('should create and emit event', async () => {
    Employee.findOne.mockResolvedValue(null);
    Employee.create.mockResolvedValue({ employee_id: 1 });
    await controller.addEmployee(req, res);
    expect(Employee.create).toHaveBeenCalled();
    expect(mockEmit).toHaveBeenCalledWith('employee:added', expect.any(Object));
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
