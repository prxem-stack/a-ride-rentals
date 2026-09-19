import {randomUUID} from 'node:crypto';
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
export function schedule(start,hours,now=Date.now()){
 const timestamp=Date.parse(start);
 if(!Number.isFinite(timestamp)||timestamp<now+3600000||timestamp>now+90*86400000)fail('Choose pickup between one hour and 90 days from now.');
 if(![6,24].includes(hours))fail('Choose a 6-hour or 24-hour package.');
 return {start:new Date(timestamp),end:new Date(timestamp+hours*3600000)};
}
export function serviceTransition(current,next,bookingStatus){
 const allowed={requested:['accepted','rejected','cancelled'],accepted:['on_the_way','cancelled'],on_the_way:['arrived'],arrived:['completed']};
 if(!allowed[current]?.includes(next))fail('This pickup/drop update is not allowed.');
 if(['on_the_way','arrived','completed'].includes(next)&&!['confirmed','active','completed'].includes(bookingStatus))fail('Confirm the booking before dispatching a vehicle.');
 return next;
}
export async function operations({path,method,data,user,pool,json,res}){
 const customer=path.match(/^\/api\/bookings\/([a-f0-9-]{36})\/service$/);
 const admin=path==='/api/admin/service';
 if(!customer&&!admin)return false;
 if(admin&&user.role!=='admin')fail('Administrator access required.',403);
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  const id=customer?customer[1]:data.bookingId;
  const booking=(await client.query('SELECT * FROM aride.bookings WHERE id=$1 FOR UPDATE',[id])).rows[0];
  if(!booking||(!admin&&booking.user_id!==user.id))fail('Booking not found.',404);
  if(customer&&method==='GET'){
   const rows=await client.query('SELECT id,kind,address,note,status,admin_note,created_at,updated_at FROM aride.services WHERE booking_id=$1 ORDER BY created_at DESC',[id]);
   await client.query('COMMIT');json(res,200,{requests:rows.rows});return true;
  }
  if(customer&&method==='POST'){
   if(!['requested','confirmed','active'].includes(booking.status))fail('This booking cannot request pickup/drop.');
   if(!['delivery','collection'].includes(data.kind))fail('Choose delivery or return collection.');
   const address=String(data.address||'').trim(),note=String(data.note||'').trim();
   if(address.length<10||address.length>500||note.length>500)fail('Enter a full address (10–500 characters) and a short note.');
   const request=(await client.query("INSERT INTO aride.services(id,booking_id,kind,address,note) VALUES($1,$2,$3,$4,$5) RETURNING id",[randomUUID(),id,data.kind,address,note])).rows[0];
   await client.query('INSERT INTO aride.audit(actor,action,target) VALUES($1,$2,$3)',[user.id,'service.requested',id]);
   await client.query('COMMIT');json(res,201,{id:request.id});return true;
  }
  if(admin&&method==='PATCH'){
   const service=(await client.query('SELECT * FROM aride.services WHERE id=$1 AND booking_id=$2 FOR UPDATE',[data.id,id])).rows[0];
   if(!service)fail('Service request not found.',404);
   serviceTransition(service.status,data.status,booking.status);
   const note=String(data.note||'').trim();if(!note||note.length>500)fail('Add a short customer-visible update.');
   await client.query('UPDATE aride.services SET status=$1,admin_note=$2,updated_at=now() WHERE id=$3',[data.status,note,service.id]);
   await client.query('INSERT INTO aride.audit(actor,action,target) VALUES($1,$2,$3)',[user.id,'service.'+data.status,id]);
   await client.query('COMMIT');json(res,200,{ok:true});return true;
  }
  fail('Method not allowed.',405);
 }catch(e){await client.query('ROLLBACK');if(e.code==='23505')fail('An open request for this service already exists.',409);throw e}finally{client.release()}
}
