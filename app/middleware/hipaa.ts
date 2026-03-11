// src/middleware/hipaa.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { HIPAACompliance } from '@/lib/hipaa/compliance';
import { SecurityAudit } from '@/lib/security/audit';

export async function hipaaMiddleware(
  req: NextRequest,
  resourceId?: string,
  resourceType?: string
) {
  const session = await getServerSession();
  
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Check if accessing PHI
  if (resourceId && resourceType) {
    // Verify consent for therapist access
    if (session.user.role === 'THERAPIST') {
      const hasConsent = await HIPAACompliance.checkConsent(
        resourceId,
        session.user.id,
        resourceType
      );

      if (!hasConsent) {
        await SecurityAudit.log({
          userId: session.user.id,
          action: 'UNAUTHORIZED_PHI_ACCESS',
          resource: resourceType,
          resourceId,
          ip: req.ip,
          severity: 'HIGH',
        });

        return NextResponse.json(
          { error: 'No consent to access this data' },
          { status: 403 }
        );
      }
    }

    // Log access
    await HIPAACompliance.logPHIAccess(
      session.user.id,
      resourceId,
      'view',
      {
        ip: req.ip,
        reason: 'Therapeutic support',
      }
    );
  }

  // Add HIPAA headers
  const response = NextResponse.next();
  response.headers.set('X-HIPAA-Compliant', 'true');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  
  return response;
}