// Keep TLS verification enabled even when a provider URL includes sslmode=require.
export function databaseOptions(connectionString,{local=false}={}){
 const url=new URL(connectionString);
 if(!['postgres:','postgresql:'].includes(url.protocol))throw Error('Use a PostgreSQL connection URL.');
 if(!url.hostname||url.pathname.length<2)throw Error('Database host and name are required.');
 const loopback=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
 if(local&&!loopback)throw Error('Unencrypted database connections are allowed only on localhost.');
 for(const key of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(key);
 return {connectionString:url.toString(),ssl:local?false:{rejectUnauthorized:true},connectionTimeoutMillis:15000};
}
