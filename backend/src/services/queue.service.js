const {Queue}=require('bullmq'); const {getRedis}=require('../config/redis'); let queue;
function getNotificationQueue(){const connection=getRedis();if(!connection||connection.status!=='ready')return null;if(!queue)queue=new Queue('notifications',{connection});return queue;}
async function enqueueNotification(data){try{const q=getNotificationQueue();if(q)await q.add('report-update',data,{attempts:3,backoff:{type:'exponential',delay:1000},removeOnComplete:1000,removeOnFail:5000});}catch(err){console.warn('Notification queue unavailable:',err.message);}}
module.exports={enqueueNotification};
