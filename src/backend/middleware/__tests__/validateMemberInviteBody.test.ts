import { Types } from 'mongoose';
import validateMemberInviteBody from 'src/backend/middleware/validateMemberInviteBody';
import UserRoles from 'src/backend/shared/constants/UserRoles';

describe('validateMemberInviteBody', () => {
  it('passes validation', async () => {
    const body = {
      emails: ['first@gmail.com'],
      role: UserRoles.CROWDSOURCER,
      viewableSectionIds: [new Types.ObjectId().toString()],
    };
    const mockReq = { body };
    const mockRes = { send: jest.fn() };
    const mockNext = jest.fn();

    // @ts-expect-error
    await validateMemberInviteBody(mockReq, mockRes, mockNext);
    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.send).not.toHaveBeenCalled();
  });

  it('fails validation', async () => {
    const body = {
      emails: [],
      role: UserRoles.CROWDSOURCER,
      viewableSectionIds: [new Types.ObjectId().toString()],
    };
    const mockReq = { body };
    const mockRes = { status: jest.fn(), send: jest.fn() };
    const mockNext = jest.fn();

    // @ts-expect-error
    await validateMemberInviteBody(mockReq, mockRes, mockNext);
    expect(mockRes.send).toHaveBeenCalled();
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockNext).not.toHaveBeenCalled();
  });
});
