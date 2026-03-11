// src/lib/hipaa/storage.ts
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { EncryptionService } from '../../lib/utils/encryption';
import { logger } from '../../lib/logger';

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export class HIPAAStorage {
  // Store PHI with encryption
  static async storePHI(
    userId: string,
    data: any,
    type: string
  ): Promise<string> {
    const encrypted = await EncryptionService.encrypt(JSON.stringify(data));
    
    const key = `phi/${userId}/${type}/${Date.now()}.enc`;
    
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_PHI_BUCKET!,
      Key: key,
      Body: encrypted,
      ServerSideEncryption: 'AES256',
      Metadata: {
        userId,
        type,
        timestamp: new Date().toISOString(),
        'hipaa-compliance': 'true',
      },
    }));

    logger.info('PHI stored', { userId, type, key });

    return key;
  }

  // Retrieve and decrypt PHI
  static async retrievePHI(key: string): Promise<any> {
    const response = await s3.send(new GetObjectCommand({
      Bucket: process.env.AWS_PHI_BUCKET!,
      Key: key,
    }));

    const encrypted = await response.Body?.transformToString();
    
    if (!encrypted) {
      throw new Error('No data found');
    }

    const decrypted = await EncryptionService.decrypt(encrypted);
    
    return JSON.parse(decrypted);
  }

  // Audit trail for PHI access
  static async logAccess(
    userId: string,
    key: string,
    action: 'read' | 'write' | 'delete'
  ) {
    await prisma.phiAccessLog.create({
      data: {
        userId,
        resourceId: key,
        action,
        timestamp: new Date(),
      },
    });
  }
}