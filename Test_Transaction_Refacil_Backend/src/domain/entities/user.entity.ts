export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public balance: number,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(id: string, email: string, name: string, initialBalance: number = 0): User {
    return new User(id, email, name, initialBalance, new Date(), new Date());
  }

  deposit(amount: number): void {
    if (amount <= 0) {
      throw new Error('Deposit amount must be positive');
    }
    this.balance += amount;
  }

  withdraw(amount: number): void {
    if (amount <= 0) {
      throw new Error('Withdrawal amount must be positive');
    }
    if (this.balance < amount) {
      throw new Error('Insufficient balance');
    }
    this.balance -= amount;
  }

  hasInsufficientBalance(amount: number): boolean {
    return this.balance < amount;
  }
}
