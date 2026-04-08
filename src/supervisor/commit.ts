import { resolutionsRef, auditLogsRef } from '../db/firestore.js';

export async function commitApprovedChanges(jobId: string, resolvedBy: string) {
  // Fetch resolutions
  const resSnapshot = await resolutionsRef.where('jobId', '==', jobId).get();
  const resolutions = resSnapshot.docs.map(d => d.data());

  const auditBatch = auditLogsRef.firestore.batch();
  const dispatched = [];

  for (const res of resolutions) {
    if (res.resolutionAction === 'skip') {
      continue;
    }

    let payload = { action: res.resolutionAction, details: {} };
    if (res.resolutionAction === 'assign_to_me') {
      payload.details = { assignedTo: resolvedBy, missingField: res.missingField };
    } else if (res.resolutionAction === 'leave_unassigned') {
      payload.details = { unassigned: true, missingField: res.missingField };
    }

    // dispatch MCP (mocked)
    dispatched.push(res.agentType);

    const logRef = auditLogsRef.doc();
    auditBatch.set(logRef, {
      id: logRef.id,
      jobId,
      agentId: res.agentType,
      action: res.resolutionAction,
      timestamp: new Date(),
      details: { ...payload.details, resolvedBy },
    });
  }

  await auditBatch.commit();
  return dispatched;
}