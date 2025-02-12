import { Types } from 'mongoose';
import validatePutUserViewableSectionBody from 'src/backend/middleware/validatePutUserViewableSectionBody';

describe('validatePutUserViewableSectionBody', () => {
  it('passes validation', async () => {
    const body = {
      viewableSectionIds: [new Types.ObjectId().toString()],
    };
    const mockReq = { body };
    const mockRes = { send: jest.fn() };
    const mockNext = jest.fn();

    // @ts-expect-error
    await validatePutUserViewableSectionBody(mockReq, mockRes, mockNext);
    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.send).not.toHaveBeenCalled();
  });

  it('fails validation', async () => {
    const body = {
      viewableSectionIdss: [new Types.ObjectId().toString()],
    };
    const mockReq = { body };
    const mockRes = { status: jest.fn(), send: jest.fn() };
    const mockNext = jest.fn();

    // @ts-expect-error
    await validatePutUserViewableSectionBody(mockReq, mockRes, mockNext);
    expect(mockRes.send).toHaveBeenCalled();
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockNext).not.toHaveBeenCalled();
  });
});
