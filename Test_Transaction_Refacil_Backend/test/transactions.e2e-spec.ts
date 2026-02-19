import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Transactions (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let testUserId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    // Register a test user
    const registerResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `test-e2e-${Date.now()}@example.com`,
        password: 'TestPassword123!',
        name: 'E2E Test User',
      });

    if (registerResponse.status === 201) {
      authToken = registerResponse.body.data?.access_token || registerResponse.body.access_token;
      testUserId = registerResponse.body.data?.user?.id || registerResponse.body.user?.id;
    }
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/transactions (POST)', () => {
    it('should create a deposit transaction', async () => {
      const transactionData = {
        transaction_id: `txn-e2e-deposit-${Date.now()}`,
        user_id: testUserId,
        amount: 100,
        type: 'deposit',
        timestamp: new Date().toISOString(),
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(transactionData)
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.transactionId).toBe(transactionData.transaction_id);
      expect(response.body.data.amount).toBe(transactionData.amount);
      expect(response.body.data.type).toBe(transactionData.type);
    });

    it('should create a withdraw transaction', async () => {
      // First deposit to have balance
      const depositData = {
        transaction_id: `txn-e2e-pre-withdraw-${Date.now()}`,
        user_id: testUserId,
        amount: 500,
        type: 'deposit',
        timestamp: new Date().toISOString(),
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(depositData)
        .expect(201);

      // Then withdraw
      const withdrawData = {
        transaction_id: `txn-e2e-withdraw-${Date.now()}`,
        user_id: testUserId,
        amount: 50,
        type: 'withdraw',
        timestamp: new Date().toISOString(),
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(withdrawData)
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.type).toBe('withdraw');
    });

    it('should reject duplicate transaction ID', async () => {
      const transactionId = `txn-e2e-duplicate-${Date.now()}`;
      const transactionData = {
        transaction_id: transactionId,
        user_id: testUserId,
        amount: 100,
        type: 'deposit',
        timestamp: new Date().toISOString(),
      };

      // First request should succeed
      await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(transactionData)
        .expect(201);

      // Second request with same ID should fail
      await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(transactionData)
        .expect(409);
    });

    it('should reject withdraw with insufficient balance', async () => {
      const withdrawData = {
        transaction_id: `txn-e2e-insufficient-${Date.now()}`,
        user_id: testUserId,
        amount: 999999999,
        type: 'withdraw',
        timestamp: new Date().toISOString(),
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(withdrawData)
        .expect(400);
    });

    it('should reject request without authentication', async () => {
      const transactionData = {
        transaction_id: `txn-e2e-noauth-${Date.now()}`,
        user_id: testUserId,
        amount: 100,
        type: 'deposit',
        timestamp: new Date().toISOString(),
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .send(transactionData)
        .expect(401);
    });

    it('should reject invalid transaction data', async () => {
      const invalidData = {
        transaction_id: '',
        user_id: '',
        amount: -100,
        type: 'invalid_type',
        timestamp: 'invalid_date',
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);
    });
  });

  describe('/transactions/user/:userId (GET)', () => {
    it('should get transactions for user', async () => {
      const response = await request(app.getHttpServer())
        .get(`/transactions/user/${testUserId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should reject access to other user transactions', async () => {
      const otherUserId = 'other-user-id-12345';

      await request(app.getHttpServer())
        .get(`/transactions/user/${otherUserId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });
  });

  describe('/transactions/balance/:userId (GET)', () => {
    it('should get balance for user', async () => {
      const response = await request(app.getHttpServer())
        .get(`/transactions/balance/${testUserId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.balance).toBeDefined();
      expect(typeof response.body.data.balance).toBe('number');
    });

    it('should reject access to other user balance', async () => {
      const otherUserId = 'other-user-id-12345';

      await request(app.getHttpServer())
        .get(`/transactions/balance/${otherUserId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });
  });

  describe('/health (GET)', () => {
    it('should return health status', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
