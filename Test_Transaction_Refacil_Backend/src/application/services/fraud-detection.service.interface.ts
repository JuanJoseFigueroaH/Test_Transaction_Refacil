export interface IFraudDetectionService {
  detectFraud(userId: string, amount: number, timestamp: Date): Promise<boolean>;
}

export const FRAUD_DETECTION_SERVICE = Symbol('IFraudDetectionService');
