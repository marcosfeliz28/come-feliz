/// <reference types="jest" />

import type { PersonalRoutineOwnerSource } from '../personalRoutineStore';
import type { Routine } from '../routines';

const OWNER_A = `cf_${'a'.repeat(43)}`;
const OWNER_B = `cf_${'b'.repeat(43)}`;
let mockOwner = OWNER_A;
let mockEpochCurrent = true;
const mockPermit = { ownerAppUserId: OWNER_A, epoch: { generation: 1 } };
const mockCapture = jest.fn<Promise<typeof mockPermit>, [unknown]>(async () => mockPermit);
const mockRead = jest.fn<Promise<Routine[]>, [unknown]>(async () => []);
const mockWrite = jest.fn<Promise<void>, [Routine[], unknown, unknown]>(async () => undefined);

jest.mock('../accountState', () => ({ getActiveAppUserId: jest.fn(async () => mockOwner) }));
jest.mock('../accountIdentityEpoch', () => ({ isAccountIdentityEpochCurrent: jest.fn(() => mockEpochCurrent) }));
jest.mock('../personalRoutineStore', () => ({
  PERSONAL_ROUTINE_OWNER_CHANGED: 'personal_routine_owner_changed',
  capturePersonalRoutinePermit: (source: unknown) => mockCapture(source),
  readPersonalRoutines: (source: unknown) => mockRead(source),
  writePersonalRoutines: (routines: Routine[], source: unknown, permit: unknown) => mockWrite(routines, source, permit),
}));

/* eslint-disable import/first -- synthetic store doubles must be installed before the adapter loads */
import { openPersonalRoutineUiSession, savePersonalRoutineUiSession } from '../personalRoutineUi';

const source: PersonalRoutineOwnerSource = { current: async () => mockOwner };
const routine: Routine = { id: 'own', name: 'Own', items: [], createdAt: 1, updatedAt: 1 };

beforeEach(() => {
  mockOwner = OWNER_A;
  mockEpochCurrent = true;
  mockCapture.mockClear();
  mockRead.mockClear();
  mockWrite.mockClear();
});

it('opens an owner-scoped UI session and preserves the captured permit for writes', async () => {
  mockRead.mockResolvedValueOnce([routine]);
  const session = await openPersonalRoutineUiSession(source);
  expect(session).toMatchObject({ ownerAppUserId: OWNER_A, routines: [routine] });
  await savePersonalRoutineUiSession(session, [routine], source);
  expect(mockWrite).toHaveBeenCalledWith([routine], source, mockPermit);
});

it('fails the open across A to B to A even though the owner value returns to A', async () => {
  mockRead.mockImplementationOnce(async () => {
    mockOwner = OWNER_B;
    mockOwner = OWNER_A;
    mockEpochCurrent = false;
    return [routine];
  });
  await expect(openPersonalRoutineUiSession(source)).rejects.toThrow('personal_routine_owner_changed');
  expect(mockWrite).not.toHaveBeenCalled();
});
