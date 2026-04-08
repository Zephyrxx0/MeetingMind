import { db } from '../config/firebase.js';
import { Job, JobSchema, Agent, AgentSchema, AuditLog, AuditLogSchema } from './schema.js';
import { FirestoreDataConverter, DocumentData, QueryDocumentSnapshot, Timestamp } from 'firebase-admin/firestore';

export const jobConverter: FirestoreDataConverter<Job> = {
  toFirestore(job: Job): DocumentData {
    return {
      ...job,
      createdAt: Timestamp.fromDate(job.createdAt),
      updatedAt: Timestamp.fromDate(job.updatedAt),
    };
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): Job {
    const data = snapshot.data();
    return JobSchema.parse({
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : data.updatedAt,
    });
  }
};

export const agentConverter: FirestoreDataConverter<Agent> = {
  toFirestore(agent: Agent): DocumentData {
    return { ...agent };
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): Agent {
    const data = snapshot.data();
    return AgentSchema.parse({
      id: snapshot.id,
      ...data,
    });
  }
};

export const auditLogConverter: FirestoreDataConverter<AuditLog> = {
  toFirestore(log: AuditLog): DocumentData {
    return {
      ...log,
      timestamp: Timestamp.fromDate(log.timestamp),
    };
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): AuditLog {
    const data = snapshot.data();
    return AuditLogSchema.parse({
      id: snapshot.id,
      ...data,
      timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toDate() : data.timestamp,
    });
  }
};

export const jobsRef = db.collection('jobs').withConverter(jobConverter);
export const agentsRef = db.collection('agents').withConverter(agentConverter);
export const auditLogsRef = db.collection('audit_log').withConverter(auditLogConverter);
