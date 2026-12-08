'use strict';
const bcrypt = require('bcryptjs'); const { randomUUID } = require('crypto');
module.exports = { async up(q) {
 const now = new Date(); const adminId=randomUUID(), residentId=randomUUID();
 await q.bulkInsert('users',[
  {id:adminId,name:'LocalFix Admin',email:'admin@localfix.dev',password_hash:await bcrypt.hash('Admin123!',12),role:'admin',is_active:true,created_at:now,updated_at:now},
  {id:residentId,name:'Demo Resident',email:'resident@localfix.dev',password_hash:await bcrypt.hash('Resident123!',12),role:'resident',is_active:true,created_at:now,updated_at:now}
 ]);
 await q.bulkInsert('categories',['Road Damage','Waste Management','Streetlight','Water Leakage','Drainage','Public Infrastructure'].map(name=>({id:randomUUID(),name,description:`${name} reports`,created_at:now,updated_at:now})));
 }, async down(q) { await q.bulkDelete('users',{email:['admin@localfix.dev','resident@localfix.dev']}); await q.bulkDelete('categories',null,{}); } };
