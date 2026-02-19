export interface User {
  id: string;
  email: string;
  name: string;
  balance: number;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
