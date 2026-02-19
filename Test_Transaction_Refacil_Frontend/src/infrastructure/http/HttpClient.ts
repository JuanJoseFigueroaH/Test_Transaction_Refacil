import axios, { type AxiosInstance, type AxiosError } from 'axios';
import type { ApiResponse } from '@application/dtos/ApiResponse';
import {
  ApiError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
  NetworkError,
} from '@infrastructure/errors/ApiError';

type TokenGetter = () => string | null;
type LogoutCallback = () => void;

let globalTokenGetter: TokenGetter | null = null;
let globalLogoutCallback: LogoutCallback | null = null;

export function setAuthCallbacks(tokenGetter: TokenGetter, logoutCallback: LogoutCallback) {
  globalTokenGetter = tokenGetter;
  globalLogoutCallback = logoutCallback;
}

function createErrorFromResponse(error: AxiosError): ApiError {
  if (!error.response) {
    return new NetworkError('Network error - please check your connection');
  }

  const statusCode = error.response.status;
  const data = error.response.data as ApiResponse<null>;
  const message = data?.message || 'An error occurred';

  switch (statusCode) {
    case 400:
      return new ValidationError(message);
    case 401:
      return new UnauthorizedError(message);
    case 403:
      return new ForbiddenError(message);
    case 404:
      return new NotFoundError(message);
    default:
      return new ApiError(message, statusCode);
  }
}

export class HttpClient {
  private client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use(
      (config) => {
        const token = globalTokenGetter ? globalTokenGetter() : null;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          if (globalLogoutCallback) {
            globalLogoutCallback();
          }
          window.location.href = '/login';
        }
        throw createErrorFromResponse(error);
      }
    );
  }

  async get<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url);
    return response.data;
  }

  async post<T>(url: string, data: unknown): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data);
    return response.data;
  }
}
