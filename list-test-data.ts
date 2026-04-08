import { jobsRef, agentsRef } from './src/db/firestore.ts';

async function listData() {
  try {
    const jobSnapshot = await jobsRef.limit(1).get();
    if (jobSnapshot.empty) {
      console.log('No jobs found.');
    } else {
      const job = jobSnapshot.docs[0];
      console.log(`Job ID: ${job.id}`);
      console.log(`Job Data: ${JSON.stringify(job.data())}`);
      
      const agentSnapshot = await agentsRef.where('jobId', '==', job.id).limit(1).get();
      if (agentSnapshot.empty) {
        console.log('No agents found for this job.');
      } else {
        const agent = agentSnapshot.docs[0];
        console.log(`Agent ID: ${agent.id}`);
        console.log(`Agent Data: ${JSON.stringify(agent.data())}`);
      }
    }
  } catch (error) {
    console.error('Error listing data:', error);
  }
}

listData();
