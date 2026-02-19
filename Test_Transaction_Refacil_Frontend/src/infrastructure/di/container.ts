import { HttpClient } from '../http/HttpClient';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { AuthRepository } from '../repositories/AuthRepository';
import { TransactionService } from '@application/services/TransactionService';
import { AuthService } from '@application/services/AuthService';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const httpClient = new HttpClient(API_BASE_URL);
const transactionRepository = new TransactionRepository(httpClient);
const authRepository = new AuthRepository(httpClient);

export const transactionService = new TransactionService(transactionRepository);
export const authService = new AuthService(authRepository);

export const container = {
  transactionService,
  authService,
};
