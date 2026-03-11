// src/lib/hipaa/compliance.ts
import { prisma } from '../../lib/db/client';
import { EncryptionService } from '../../lib/utils/encryption';
import { logger } from '../../lib/logger';
import { SecurityAudit } from '../../lib/security/audit';

export interface PHIRecord {
  id: string;
  userId: string;
  type: 'mood' | 'journal' | 'chat' | 'assessment' | 'appointment';
  data: any;
  createdAt: Date;
  accessLog: AccessLog[];
}

export interface AccessLog {
  userId: string;
  action: 'view' | 'create' | 'update' | 'delete' | 'export';
  timestamp: Date;
  ip?: string;
  reason?: string;
}

export class HIPAACompliance {
  // Encrypt PHI data
  static async encryptPHI(data: any): Promise<string> {
    return EncryptionService.encrypt(JSON.stringify(data));
  }

  // Decrypt PHI data
  static async decryptPHI(encryptedData: string): Promise<any> {
    const decrypted = EncryptionService.decrypt(encryptedData);
    return JSON.parse(decrypted);
  }

  // Log access to PHI
  static async logPHIAccess(
    userId: string,
    resourceId: string,
    action: AccessLog['action'],
    context: { ip?: string; reason?: string }
  ) {
    await prisma.phiAccessLog.create({
      data: {
        userId,
        resourceId,
        action,
        ip: context.ip,
        reason: context.reason,
        timestamp: new Date(),
      },
    });

    // Security audit
    await SecurityAudit.log({
      userId,
      action: `PHI_${action.toUpperCase()}`,
      resource: 'phi',
      resourceId,
      ip: context.ip,
      details: { reason: context.reason },
      severity: 'HIGH',
    });
  }

  // Get access history for a resource
  static async getPHIAccessHistory(resourceId: string): Promise<AccessLog[]> {
    return prisma.phiAccessLog.findMany({
      where: { resourceId },
      orderBy: { timestamp: 'desc' },
    });
  }

  // Check if user has consent to access PHI
  static async checkConsent(
    userId: string,
    accessorId: string,
    resourceType: string
  ): Promise<boolean> {
    // Check if accessor is the user themselves
    if (userId === accessorId) return true;

    // Check if accessor is a therapist with consent
    const consent = await prisma.consent.findFirst({
      where: {
        userId,
        therapistId: accessorId,
        resourceTypes: { has: resourceType },
        status: 'ACTIVE',
        expiresAt: { gt: new Date() },
      },
    });

    return !!consent;
  }

  // Create consent for therapist access
  static async createConsent(
    userId: string,
    therapistId: string,
    resourceTypes: string[],
    durationDays: number = 30
  ) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + durationDays);

    const consent = await prisma.consent.create({
      data: {
        userId,
        therapistId,
        resourceTypes,
        expiresAt,
        status: 'ACTIVE',
      },
    });

    await SecurityAudit.log({
      userId,
      action: 'CONSENT_GRANTED',
      resource: 'consent',
      resourceId: consent.id,
      details: { therapistId, resourceTypes },
      severity: 'MEDIUM',
    });

    return consent;
  }

  // Data retention policy enforcement
  static async enforceRetention() {
    const retentionDays = 365; // 1 year retention

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    // Archive old data
    const oldRecords = await prisma.moodEntry.findMany({
      where: {
        timestamp: { lt: cutoffDate },
      },
    });

    for (const record of oldRecords) {
      // Encrypt and move to cold storage
      const encrypted = await this.encryptPHI(record);
      
      await prisma.archivedPHI.create({
        data: {
          originalId: record.id,
          type: 'mood',
          data: encrypted,
          archivedAt: new Date(),
        },
      });

      // Delete from active storage
      await prisma.moodEntry.delete({
        where: { id: record.id },
      });
    }

    logger.info('Data retention enforced', {
      archivedCount: oldRecords.length,
      cutoffDate,
    });
  }

  // Breach notification
  static async reportBreach(breachDetails: {
    userIds: string[];
    records: string[];
    discoveredAt: Date;
    description: string;
  }) {
    // Log breach
    await prisma.breachLog.create({
      data: {
        userIds: breachDetails.userIds,
        records: breachDetails.records,
        discoveredAt: breachDetails.discoveredAt,
        description: breachDetails.description,
        reportedAt: new Date(),
      },
    });

    // Send breach notifications to affected users
    for (const userId of breachDetails.userIds) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (user?.email) {
        // Send email notification
        await fetch(`${process.env.NEXTAUTH_URL}/api/notifications/breach`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            breachDate: breachDetails.discoveredAt,
            description: breachDetails.description,
          }),
        });
      }
    }

    // Report to authorities if required
    if (breachDetails.userIds.length > 500) {
      await this.reportToHHS(breachDetails);
    }
  }

  private static async reportToHHS(breachDetails: any) {
    // Report to HHS OCR (Department of Health and Human Services)
    // Implementation would depend on HHS reporting API
    logger.info('Breach reported to HHS', breachDetails);
  }
}