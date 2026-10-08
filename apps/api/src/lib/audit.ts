import type { Request } from 'express';
import { prisma } from './prisma.js';
import { logger } from './logger.js';

export interface AuditContext {
    actorId: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    diff?: Record<string, unknown>;
    ip?: string | null;
}

/**
 * Write an audit log row. Never throws — failures are logged but do not
 * break the admin request that triggered them. This is a deliberate trade-off:
 * losing an audit row is worse than failing the request, but failing a
 * successful write because the audit failed is worse still. We log loudly.
 */
export async function writeAudit(ctx: AuditContext): Promise<void> {
    try {
        await prisma.auditLog.create({
            data: {
                actorId: ctx.actorId,
                action: ctx.action,
                entity: ctx.entity,
                entityId: ctx.entityId ?? null,
                diff: (ctx.diff ?? {}) as object,
                ip: ctx.ip ?? null,
            },
        });
    } catch (err) {
        logger.error(
            { err, action: ctx.action, entity: ctx.entity, entityId: ctx.entityId },
            'Failed to write audit log',
        );
    }
}

/**
 * Convenience: extract actorId and IP from an authenticated request.
 */
//Re-enabled in Batch 2 once req.user is typed.
export function auditContextFrom(
  req: Request,
  action: string,
  entity: string,
  entityId?: string | null,
  diff?: Record<string, unknown>,
): AuditContext {
  return {
    actorId: req.user?.id ?? null,
    action,
    entity,
    entityId: entityId ?? null,
    diff,
    ip: req.ip ?? null,
  };
}
