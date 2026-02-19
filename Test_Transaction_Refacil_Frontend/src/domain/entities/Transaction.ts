export enum TransactionType {
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
}

export interface Transaction {
  id: string;
  transactionId: string;
  userId: string;
  amount: number;
  type: TransactionType;
  timestamp: Date;
  createdAt: Date;
}
