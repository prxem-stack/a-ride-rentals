import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '@/app/chatgpt-auth';
export const settings=env as typeof env & {ADMIN_USER_ID?:string;BOOKINGS_ENABLED?:string};
export function db(){if(!env.DB)throw new Error('Storage is unavailable');return env.DB;}
export async function user(){const u=await getChatGPTUser();if(!u)throw new Error('Sign in required');return u;}
export async function admin(){const u=await user();if(!settings.ADMIN_USER_ID||u.userId!==settings.ADMIN_USER_ID)throw new Error('Administrator access required');return u;}
export function sameOrigin(req:Request){const origin=req.headers.get('origin');if(!origin||origin!==new URL(req.url).origin)throw new Error('Invalid request origin');}
export function failure(e:unknown){const m=e instanceof Error?e.message:'Request failed';const auth=/required/.test(m);return Response.json({error:auth?m:'Unable to complete request. Please retry.'},{status:auth?403:400,headers:{'Cache-Control':'no-store'}});}
