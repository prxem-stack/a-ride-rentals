import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import pg from 'pg';
import {databaseOptions} from '../server/database.mjs';
if(process.env.ARIDE_INTEGRATION_TEST!=='1')throw Error('Set ARIDE_INTEGRATION_TEST=1 for disposable integration test accounts.');
const db=new pg.Client(databaseOptions(process.env.DATABASE_URL));await db.connect();
const phone='9'+String(randomBytes(4).readUInt32BE()%1000000000).padStart(9,'0');
const password=randomBytes(24).toString('base64url');let userId;
async function request(path,body,token,method=body?'POST':'GET'){const r=await fetch((process.env.API_BASE_URL||'http://127.0.0.1:5185')+'/api'+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json()}}
try{
 const sign=await request('/auth/signup',{phone,password,name:'Disposable integration test'});assert.equal(sign.status,201);userId=sign.data.user.id;assert.equal(sign.data.user.role,'customer');
 const login=await request('/auth/login',{phone,password});assert.equal(login.status,200);assert.equal(login.data.user.id,userId);
 assert.equal((await request('/admin/dashboard',null,login.data.token)).status,403);
 assert.equal((await request('/auth/login',{phone,password:'wrong-password-value'})).status,401);
 const newPassword=randomBytes(24).toString('base64url');const recover=await request('/auth/recover',{phone,password:newPassword,recoveryCode:sign.data.recoveryCode});assert.equal(recover.status,200);
 assert.equal((await request('/me',null,login.data.token)).status,401);
 assert.equal((await request('/auth/login',{phone,password:newPassword})).status,200);
 assert.equal((await request('/auth/recover',{phone,password,recoveryCode:sign.data.recoveryCode})).status,401);
 await db.query('BEGIN');const vehicle='test-'+randomUUID(),location='test-'+randomUUID();
 await db.query("INSERT INTO aride.vehicles(id,name,category,six,daily) VALUES($1,'Integration test','Bike',40000,70000)",[vehicle]);
 await db.query("INSERT INTO aride.locations(id,name) VALUES($1,'Integration test')",[location]);
 const insert='INSERT INTO aride.bookings(id,user_id,vehicle_id,location_id,starts_at,ends_at,rental) VALUES($1,$2,$3,$4,$5,$6,40000)';
 await db.query(insert,[randomUUID(),userId,vehicle,location,'2030-01-01T00:00Z','2030-01-01T06:00Z']);
 await db.query('SAVEPOINT overlap');let overlap=false;try{await db.query(insert,[randomUUID(),userId,vehicle,location,'2030-01-01T01:00Z','2030-01-01T07:00Z'])}catch(e){overlap=e.code==='23P01';await db.query('ROLLBACK TO SAVEPOINT overlap')}assert.ok(overlap);
 await db.query(insert,[randomUUID(),userId,vehicle,location,'2030-01-01T06:00Z','2030-01-01T12:00Z']);await db.query('ROLLBACK');
 console.log('PASS: real Neon signup, login, incorrect password rejection, customer/admin isolation, single-use recovery, session revocation, overlap rejection and adjacent booking acceptance.');
}finally{await db.query('ROLLBACK').catch(()=>{});if(userId)await db.query('DELETE FROM aride.users WHERE id=$1 AND name=$2',[userId,'Disposable integration test']);await db.end()}
