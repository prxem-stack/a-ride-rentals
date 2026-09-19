import {Capacitor} from '@capacitor/core';
const base=(import.meta.env.VITE_API_URL||'').replace(/\/$/,'');
export const getToken=()=>sessionStorage.getItem('aride-session')||'';
export const saveToken=(value:string)=>value?sessionStorage.setItem('aride-session',value):sessionStorage.removeItem('aride-session');
export async function api(path:string,method='GET',body?:unknown){
 if(Capacitor.isNativePlatform()&&!base)throw Error('This installed version has no live server connection. An updated app is needed after the server is connected.');
 const response=await fetch(base+'/api'+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(getToken()?{Authorization:'Bearer '+getToken()}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)}).catch(()=>{throw Error('Service is unreachable. Check your connection and try again.');});
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('The app could not reach its account service. Please try again after the server is connected.');
 const data=await response.json().catch(()=>({error:'The account service returned an invalid response. Please retry.'}));
 if(!response.ok||data.error)throw Error(data.error||'Please try again.');return data;
}
export async function documentImage(id:string){const r=await fetch(base+'/api/admin/documents/'+id,{headers:{Authorization:'Bearer '+getToken()}});if(!r.ok)throw Error('Unable to open this private document.');return URL.createObjectURL(await r.blob());}
export const money=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(paise/100);
export const date=(s:string)=>new Date(s).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
export async function pay(id:string){
 const order=await api('/bookings/'+id+'/pay','POST',{});
 if(!(window as any).Razorpay)await new Promise<void>((resolve,reject)=>{const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.onload=()=>resolve();script.onerror=()=>reject(Error('Payment checkout could not load.'));document.head.appendChild(script)});
 return new Promise<void>((resolve,reject)=>{const checkout=new (window as any).Razorpay({key:order.key,order_id:order.orderId,amount:order.amount,currency:order.currency,name:'A-ride rentals',handler:async(result:any)=>{try{await api('/bookings/'+id+'/verify','POST',{orderId:result.razorpay_order_id,paymentId:result.razorpay_payment_id,signature:result.razorpay_signature});resolve()}catch(e){reject(e)}},modal:{ondismiss:()=>reject(Error('Checkout closed. Your booking remains in your booking list.'))}});checkout.on('payment.failed',()=>reject(Error('Payment failed. Check your booking before retrying.')));checkout.open()});
}
