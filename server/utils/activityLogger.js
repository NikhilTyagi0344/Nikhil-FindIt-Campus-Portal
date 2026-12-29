import ActivityLog from '../models/ActivityLog.js';

/**
 * Records an immutable audit entry in MongoDB ActivityLogs.
 * Fails softly (logs to stderr) so auxiliary audit writes never interrupt
 * core user requests if logging encounters a transient issue.
 */
export async function logActivity({
  actor = null,
  actorName = 'System',
  actorRole = 'system',
  action,
  entityType = 'System',
  entityId = null,
  details,
  req = null,
  metadata = {},
}) {
  try {
    const resolvedActor = actor || req?.user?._id || null;
    const resolvedName = req?.user?.name || actorName;
    const resolvedRole = req?.user?.role || actorRole;
    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || '';

    await ActivityLog.create({
      actor: resolvedActor,
      actorName: resolvedName,
      actorRole: resolvedRole,
      action,
      entityType,
      entityId,
      details,
      ipAddress: String(ipAddress).slice(0, 64),
      metadata,
    });
  } catch (err) {
    console.error('[ActivityLog Warning]', err.message);
  }
}
