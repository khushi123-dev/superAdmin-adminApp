const controller = require('../controller/documentController');
const { EmployeeDocument } = require('../models');
const { mockRes } = require('../utils/setupMocks');
const mockEmit = jest.fn(); 
jest.mock('../models');

jest.mock('../socket', () => ({
  getIo: () => ({ emit: mockEmit }),
}));

describe('Document Upload', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      params: { employee_id: 1 },
      body: { doc_type: 'passport' },
      file: { filename: 'a.pdf' }
    };
    res = mockRes();
  });

  it('should reject if no file', async () => {
    req.file = null;
    await controller.uploadDocument(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'No file uploaded' });
  });

  it('should upload document and emit socket event', async () => {
    EmployeeDocument.create.mockResolvedValue({ doc_id: 2 });
    await controller.uploadDocument(req, res);

    expect(EmployeeDocument.create).toHaveBeenCalled();
    expect(mockEmit).toHaveBeenCalledWith('document:uploaded', expect.any(Object));
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Document uploaded' }));
  });
});
