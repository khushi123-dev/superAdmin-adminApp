const controller = require('../controller/employeeController');
const { Leave } = require('../models');
const { mockRes } = require('../utils/setupMocks');
const mockEmit = jest.fn(); 
jest.mock('../models');

jest.mock('../socket', () => ({
  getIo: () => ({ emit: mockEmit }),
}));

describe('Leave Controller', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      body: {
        employee_id: 7,
        branch_id: 12,
        from_date: '2024-01-01',
        to_date: '2024-01-04',
        reason: 'sick'
      },
      user: {}
    };
    res = mockRes();
  });

  it('should reject if missing required fields', async () => {
    req.body.from_date = '';
    await controller.applyLeave(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('should create leave and emit event', async () => {
    Leave.create.mockResolvedValue({ id: 3 });
    await controller.applyLeave(req, res);
    expect(mockEmit).toHaveBeenCalledWith('leave:applied', expect.any(Object));
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Leave request submitted' }));
  });
});
