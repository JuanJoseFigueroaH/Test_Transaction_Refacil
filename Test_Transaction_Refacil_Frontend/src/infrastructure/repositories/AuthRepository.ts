import type { IAuthRepository, RegisterDto, LoginDto } from '@domain/repositories/IAuthRepository';
import type { AuthResponse } from '@domain/entities/User';
import type { HttpClient } from '../http/HttpClient';

export class AuthRepository implements IAuthRepository {
  constructor(private readonly httpClient: HttpClient) {}

  async register(data: RegisterDto): Promise<AuthResponse> {
    const response = await this.httpClient.post<AuthResponse>('/auth/register', data);
    if (!response.data) {
      throw new Error('Invalid response from server');
    }
    return response.data;
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    const response = await this.httpClient.post<AuthResponse>('/auth/login', data);
    if (!response.data) {
      throw new Error('Invalid response from server');
    }
    return response.data;
  }

  async getProfile(): Promise<any> {
    const response = await this.httpClient.get<any>('/auth/profile');
    return response.data;
  }
}
