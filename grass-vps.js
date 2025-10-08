// grass-vps.js
// Minimal script to emulate the GET calls found in your HAR.
// Usage: export GRASS_AUTH="Bearer xxx" (if needed) then: node grass-vps.js

const axios = require('axios');

const AUTH = process.env.GRASS_AUTH || null; // set env var if you have token
const BASE = 'https://api.grass.io';

const defaultHeaders = () => {
  const h = {
    'User-Agent': 'grass-vps/1.0',
    'Accept': 'application/json'
  };
  if (AUTH) h['Authorization'] = AUTH;
  return h;
};

async function call(path, params = {}) {
  try {
    const url = `${BASE}${path}`;
    const r = await axios.get(url, {
      headers: defaultHeaders(),
      params
    });
    console.log(new Date().toISOString(), path, '=>', r.status);
    console.log('body:', JSON.stringify(r.data).slice(0, 1000)); // preview
    return r.data;
  } catch (err) {
    if (err.response) {
      console.warn(new Date().toISOString(), path, '=>', err.response.status, '-', err.response.data);
    } else {
      console.error(new Date().toISOString(), path, '=>', err.message);
    }
    return null;
  }
}

async function main() {
  // Example calls observed in HAR
  await call('/epochEarnings', { input: '{"limit":1}' });
  await call('/activeDevices');
  await call('/activeIps');
  await call('/retrieveUserSettings');
  await call('/retrieveUser');
  // If you know deviceId from HAR, add it here:
  // await call('/retrieveDevice', { input: JSON.stringify({ deviceId: "45ac403b-..." }) });

  // call external IP lookup (bigdatacloud) too
  try {
    const r = await axios.get('https://api.bigdatacloud.net/data/client-ip');
    console.log('client-ip =>', r.status, r.data);
  } catch(e){ console.warn('client-ip error', e.message); }
}

main().catch(e=>console.error(e));
