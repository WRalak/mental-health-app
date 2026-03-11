// scripts/security-audit.ts
import { prisma } from '@/lib/db/client';
import { SecurityAudit } from '@/lib/security/audit';
import { sendAlert } from '@/lib/notifications/alert';

async function runSecurityAudit() {
  console.log('🔍 Starting security audit...');

  // Check for multiple failed login attempts
  const failedLogins = await prisma.auditLog.groupBy({
    by: ['userId'],
    where: {
      action: 'AUTH_FAILURE',
      createdAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      },
    },
    _count: true,
    having: {
      _count: {
        gte: 10, // More than 10 failed attempts
      },
    },
  });

  if (failedLogins.length > 0) {
    await sendAlert({
      title: '🚨 Multiple Failed Login Attempts',
      message: `${failedLogins.length} users have had 10+ failed login attempts in 24h`,
      severity: 'HIGH',
    });
  }

  // Check for suspicious IPs
  const suspiciousIPs = await prisma.auditLog.groupBy({
    by: ['ip'],
    where: {
      createdAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    },
    _count: true,
    having: {
      _count: {
        gte: 100, // More than 100 requests from same IP
      },
    },
  });

  if (suspiciousIPs.length > 0) {
    await sendAlert({
      title: '🌐 Suspicious IP Activity',
      message: `${suspiciousIPs.length} IPs have made 100+ requests in 24h`,
      severity: 'MEDIUM',
    });
  }

  // Check for data access patterns
  const excessiveDataAccess = await prisma.auditLog.findMany({
    where: {
      action: 'DATA_ACCESS',
      createdAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    },
  });

  // Group by user and resource
  const accessByUser = excessiveDataAccess.reduce((acc, log) => {
    const key = `${log.userId}-${log.resource}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  for (const [key, count] of Object.entries(accessByUser)) {
    if (count > 1000) {
      const [userId, resource] = key.split('-');
      await sendAlert({
        title: '📊 Excessive Data Access',
        message: `User ${userId} accessed ${resource} ${count} times in 24h`,
        severity: 'MEDIUM',
      });
    }
  }

  console.log('✅ Security audit complete');
}

// Run audit
runSecurityAudit().catch(console.error);