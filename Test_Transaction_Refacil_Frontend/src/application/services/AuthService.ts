import type { IAuthRepository, RegisterDto, LoginDto } from '@domain/repositories/IAuthRepository';
import type { AuthResponse } from '@domain/entities/User';

export class AuthService {
  constructor(private readonly authRepository: IAuthRepository) {}

  async register(data: RegisterDto): Promise<AuthResponse> {
    this.validateEmail(data.email);
    this.validatePassword(data.password);
    this.validateName(data.name);

    return this.authRepository.register(data);
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    this.validateEmail(data.email);
    
    if (!data.password) {
      throw new Error('Password is required');
    }

    return this.authRepository.login(data);
  }

  async getProfile(): Promise<any> {
    return this.authRepository.getProfile();
  }

  private validateEmail(email: string): void {
    if (!email) {
      throw new Error('Email is required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }
  }

  private validatePassword(password: string): void {
    if (!password) {
      throw new Error('Password is required');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
  }

  private validateName(name: string): void {
    if (!name) {
      throw new Error('Name is required');
    }

    if (name.length < 2) {
      throw new Error('Name must be at least 2 characters');
    }
  }
}
