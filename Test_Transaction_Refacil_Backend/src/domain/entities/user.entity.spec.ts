import { User } from './user.entity';

describe('User Entity', () => {
  it('should create a user with default balance', () => {
    const user = User.create('user-1', 'user@example.com', 'Test User');

    expect(user).toBeDefined();
    expect(user.id).toBe('user-1');
    expect(user.balance).toBe(0);
  });

  it('should create a user with initial balance', () => {
    const user = User.create('user-1', 'user@example.com', 'Test User', 1000);

    expect(user.balance).toBe(1000);
  });

  it('should deposit amount', () => {
    const user = User.create('user-1', 'user@example.com', 'Test User', 100);
    user.deposit(50);

    expect(user.balance).toBe(150);
  });

  it('should withdraw amount', () => {
    const user = User.create('user-1', 'user@example.com', 'Test User', 100);
    user.withdraw(30);

    expect(user.balance).toBe(70);
  });

  it('should throw error when withdrawing more than balance', () => {
    const user = User.create('user-1', 'user@example.com', 'Test User', 50);

    expect(() => user.withdraw(100)).toThrow('Insufficient balance');
  });

  it('should check insufficient balance', () => {
    const user = User.create('user-1', 'user@example.com', 'Test User', 50);

    expect(user.hasInsufficientBalance(100)).toBe(true);
    expect(user.hasInsufficientBalance(30)).toBe(false);
  });
});
