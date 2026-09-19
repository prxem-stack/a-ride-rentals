import {randomBytes,scrypt as scryptCallback,timingSafeEqual,createHash,createHmac} from 'node:crypto';
import {promisify} from 'node:util';
const scrypt=promisify(scryptCallback);
export const token=()=>randomBytes(32).toString('base64url');
export const digest=value=>createHash('sha256').update(value).digest('hex');
export function phone(value){const p=String(value||'').replace(/[\s()-]/g,'');const n=p.replace(/^\+91/,'');if(!/^[6-9]\d{9}$/.test(n))throw Error('Enter a valid 10-digit Indian mobile number.');return '+91'+n;}
export function password(value){if(typeof value!=='string'||value.length<10||value.length>128)throw Error('Use a password between 10 and 128 characters.');return value;}
export async function hashPassword(value){password(value);const salt=randomBytes(16).toString('hex');const key=await scrypt(value,salt,64);return `${salt}:${key.toString('hex')}`;}
export async function verifyPassword(value,encoded){if(typeof value!=='string'||value.length>128)return false;const [salt,hex]=encoded.split(':');const key=await scrypt(value,salt,64);const expected=Buffer.from(hex,'hex');return expected.length===key.length&&timingSafeEqual(expected,key);}
export function signature(body,signature,secret){if(!secret||typeof signature!=='string'||!/^[a-f0-9]{64}$/i.test(signature))return false;return timingSafeEqual(Buffer.from(signature,'hex'),createHmac('sha256',secret).update(body).digest());}
export function quote(vehicle,hours){if(!Number.isInteger(hours)||!((vehicle.six?[6,24]:[24]).includes(hours)))throw Error('Choose an available rental package.');return hours===6?vehicle.six:vehicle.daily;}
export function imageType(bytes){if(bytes.length>=8&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'image/png';if(bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';throw Error('Upload a JPEG or PNG image.');}
