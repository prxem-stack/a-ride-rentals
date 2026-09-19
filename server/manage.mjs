import pg from 'pg';
import {databaseOptions} from './database.mjs';
import {readFile} from 'node:fs/promises';
import {phone} from './security.mjs';
if(!process.env.DATABASE_URL)throw Error('Set DATABASE_URL privately in the environment.');
const db=new pg.Client(databaseOptions(process.env.DATABASE_URL,{local:process.env.DB_SSL==='disable'}));
await db.connect();
try{
 if(process.argv[2]==='migrate'){await db.query(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));console.log('A-ride schema is ready.');}
 else if(process.argv[2]==='admin'){
  if(!process.env.ADMIN_USER_ID||!process.env.ADMIN_PHONE)throw Error('Set ADMIN_USER_ID and ADMIN_PHONE after independently verifying the owner account.');
  const r=await db.query("UPDATE aride.users SET role='admin' WHERE id=$1 AND phone=$2 RETURNING id",[process.env.ADMIN_USER_ID,phone(process.env.ADMIN_PHONE)]);
  if(r.rowCount!==1)throw Error('No matching owner account.');console.log('Owner role assigned.');
 }else throw Error('Use migrate or admin.');
}finally{await db.end()}
