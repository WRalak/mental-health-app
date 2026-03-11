// src/lib/security/audit.ts
import { prisma } from '../../lib/db/client';
import { logger } from '../../lib/logger';

export interface AuditEvent {
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  ip?: string;
  userAgent?: string;
  details?: Record<string, any>;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export class SecurityAudit {
  static async log(event: AuditEvent) {
    try {
      // Store in database
      await prisma.auditLog.create({
        data: {
          userId: event.userId,
          action: event.action,
          resource: event.resource,
          resourceId: event.resourceId,
          ip: event.ip,
          userAgent: event.userAgent,
          details: event.details ? JSON.stringify(event.details) : null,
          severity: event.severity,
        },
      });

      // Log to file
      logger.info('SECURITY_AUDIT', {
        ...event,
        timestamp: new Date().toISOString(),
      });

      // Send alert for high severity events
      if (event.severity === 'HIGH' || event.severity === 'CRITICAL') {
        await this.sendAlert(event);
      }
    } catch (error) {
      logger.error('Failed to log security audit', { error });
    }
  }

  static async getAuditTrail(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any[]> {
    const logs = await prisma.auditLog.findMany({
      where: {
        userId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return logs.map(log => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null,
    }));
  }

  private static async sendAlert(event: AuditEvent) {
    // Send to security team
    await fetch(process.env.SECURITY_WEBHOOK!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `🚨 SECURITY ALERT: ${event.action}`,
        attachments: [{
          color: event.severity === 'CRITICAL' ? 'danger' : 'warning',
          fields: [
            { title: 'User', value: event.userId, short: true },
            { title: 'Action', value: event.action, short: true },
            { title: 'Resource', value: event.resource, short: true },
            { title: 'IP', value: event.ip || 'Unknown', short: true },
            { title: 'Severity', value: event.severity, short: true },
            { title: 'Details', value: JSON.stringify(event.details) },
          ],
          timestamp: Math.floor(Date.now() / 1000),
        }],
      }),
    });
  }
}

// Middleware to log all authentication events
export async function authAuditMiddleware(req: Request, next: Function) {
  const start = Date.now();
  
  try {
    const response = await next();
    
    const duration = Date.now() - start;
    
    // Log successful auth
    if (response.status === 200) {
      await SecurityAudit.log({
        userId: response.user?.id || 'unknown',
        action: 'AUTH_SUCCESS',
        resource: 'authentication',
        ip: req.headers.get('x-forwarded-for') || undefined,
        userAgent: req.headers.get('user-agent') || undefined,
        details: {
          method: req.method,
          path: new URL(req.url).pathname,
          duration,
        },
        severity: 'LOW',
      });
    }
    
    return response;
  } catch (error) {
    // Log failed auth attempt
    await SecurityAudit.log({
      userId: 'unknown',
      action: 'AUTH_FAILURE',
      resource: 'authentication',
      ip: req.headers.get('x-forwarded-for') || undefined,
      userAgent: req.headers.get('user-agent') || undefined,
      details: {
        error: error.message,
        path: new URL(req.url).pathname,
      },
      severity: 'MEDIUM',
    });
    
    throw error;
  }
}