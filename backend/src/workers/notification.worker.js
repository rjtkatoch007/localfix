require('dotenv').config();const {Worker}=require('bullmq');const Redis=require('ioredis');
if(!process.env.REDIS_URL){console.error('REDIS_URL is required for notification worker');process.exit(1);}
const connection=new Redis(process.env.REDIS_URL,{maxRetriesPerRequest:null});
const worker=new Worker('notifications',async job=>{const {userId,reportId,status}=job.data;console.log(`[notification placeholder] user=${userId} report=${reportId} status=${status}`);/* Integrate email/SMS provider here. In-app notification is already persisted by the API transaction. */},{connection});worker.on('completed',job=>console.log('Notification job completed',job.id));worker.on('failed',(job,err)=>console.error('Notification job failed',job?.id,err));
