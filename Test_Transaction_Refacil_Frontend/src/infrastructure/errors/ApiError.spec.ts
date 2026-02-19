import { describe, it, expect } from 'vitest';
import {
  ApiError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
  NetworkError,
} from './ApiError';

describe('ApiError', () => {
  describe('ApiError base class', () => {
    it('should create error with message and status code', () => {
      const error = new ApiError('Test error', 500);

      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(500);
      expect(error.name).toBe('ApiError');
    });

    it('should create error with optional code', () => {
      const error = new ApiError('Test error', 500, 'CUSTOM_CODE');

      expect(error.code).toBe('CUSTOM_CODE');
    });

    it('should be instance of Error', () => {
      const error = new ApiError('Test', 500);

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(ApiError);
    });
  });

  describe('isApiError', () => {
    it('should return true for ApiError instances', () => {
      const error = new ApiError('Test', 500);

      expect(ApiError.isApiError(error)).toBe(true);
    });

    it('should return false for regular Error', () => {
      const error = new Error('Test');

      expect(ApiError.isApiError(error)).toBe(false);
    });

    it('should return false for non-error values', () => {
      expect(ApiError.isApiError('string')).toBe(false);
      expect(ApiError.isApiError(null)).toBe(false);
      expect(ApiError.isApiError(undefined)).toBe(false);
    });
  });

  describe('fromResponse', () => {
    it('should create ApiError from response with message', () => {
      const response = { message: 'Server error' };
      const error = ApiError.fromResponse(response, 500);

      expect(error.message).toBe('Server error');
      expect(error.statusCode).toBe(500);
    });

    it('should use default message when response has no message', () => {
      const error = ApiError.fromResponse({}, 500);

      expect(error.message).toBe('An error occurred');
    });

    it('should extract code from response', () => {
      const response = { message: 'Error', code: 'ERR_001' };
      const error = ApiError.fromResponse(response, 500);

      expect(error.code).toBe('ERR_001');
    });
  });

  describe('UnauthorizedError', () => {
    it('should have correct defaults', () => {
      const error = new UnauthorizedError();

      expect(error.message).toBe('Unauthorized');
      expect(error.statusCode).toBe(401);
      expect(error.code).toBe('UNAUTHORIZED');
      expect(error.name).toBe('UnauthorizedError');
    });

    it('should accept custom message', () => {
      const error = new UnauthorizedError('Custom unauthorized');

      expect(error.message).toBe('Custom unauthorized');
    });
  });

  describe('ForbiddenError', () => {
    it('should have correct defaults', () => {
      const error = new ForbiddenError();

      expect(error.message).toBe('Forbidden');
      expect(error.statusCode).toBe(403);
      expect(error.code).toBe('FORBIDDEN');
      expect(error.name).toBe('ForbiddenError');
    });
  });

  describe('NotFoundError', () => {
    it('should have correct defaults', () => {
      const error = new NotFoundError();

      expect(error.message).toBe('Not found');
      expect(error.statusCode).toBe(404);
      expect(error.code).toBe('NOT_FOUND');
      expect(error.name).toBe('NotFoundError');
    });
  });

  describe('ValidationError', () => {
    it('should have correct defaults', () => {
      const error = new ValidationError('Invalid input');

      expect(error.message).toBe('Invalid input');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.name).toBe('ValidationError');
    });

    it('should accept validation errors object', () => {
      const errors = { email: ['Invalid email format'] };
      const error = new ValidationError('Validation failed', errors);

      expect(error.errors).toEqual(errors);
    });
  });

  describe('NetworkError', () => {
    it('should have correct defaults', () => {
      const error = new NetworkError();

      expect(error.message).toBe('Network error');
      expect(error.statusCode).toBe(0);
      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.name).toBe('NetworkError');
    });
  });
});
