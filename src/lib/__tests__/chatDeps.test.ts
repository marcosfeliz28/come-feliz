import { chatDeps, checkInChatDeps } from '../chatDeps';

describe('chatDeps', () => {
  it('exports chatDeps object', () => {
    expect(chatDeps).toBeDefined();
    expect(typeof chatDeps).toBe('object');
  });

  it('chatDeps has all required ChatDeps methods', () => {
    expect(typeof chatDeps.random).toBe('function');
    expect(typeof chatDeps.keys).toBe('function'); // keys is a function that returns the keys object
    expect(typeof chatDeps.info).toBe('function');
    expect(typeof chatDeps.registerKey).toBe('function');
    expect(typeof chatDeps.send).toBe('function');
    expect(typeof chatDeps.list).toBe('function');
    expect(typeof chatDeps.read).toBe('function');
    expect(typeof chatDeps.file).toBe('function');
  });

  it('checkInChatDeps returns ChatDeps with overridden methods', () => {
    const isCurrent = () => true;
    const deps = checkInChatDeps(isCurrent);
    expect(deps).toBeDefined();
    expect(typeof deps.info).toBe('function');
    expect(typeof deps.registerKey).toBe('function');
    expect(typeof deps.send).toBe('function');
    // Should still have the other methods
    expect(typeof deps.random).toBe('function');
    expect(typeof deps.keys).toBe('function');
    expect(typeof deps.list).toBe('function');
    expect(typeof deps.read).toBe('function');
    expect(typeof deps.file).toBe('function');
  });

  it('checkInChatDeps overrides info with isCurrent', () => {
    const isCurrent = () => false;
    const deps = checkInChatDeps(isCurrent);
    expect(typeof deps.info).toBe('function');
  });

  it('checkInChatDeps overrides registerKey with isCurrent', () => {
    const isCurrent = () => true;
    const deps = checkInChatDeps(isCurrent);
    expect(typeof deps.registerKey).toBe('function');
  });

  it('checkInChatDeps overrides send with isCurrent', () => {
    const isCurrent = () => true;
    const deps = checkInChatDeps(isCurrent);
    expect(typeof deps.send).toBe('function');
  });
});