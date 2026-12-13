const WebSocket = require('ws');
const { HttpsProxyAgent } = require('https-proxy-agent');
const agent = process.env.https_proxy ? new HttpsProxyAgent(process.env.https_proxy) : undefined;
const URL = 'wss://YOUR_API_ID.execute-api.us-east-1.amazonaws.com/production';
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function client(name) {
  const ws = new WebSocket(URL, { agent });
  ws.on('message', (d) => console.log(`[${name} received]`, d.toString()));
  ws.on('error', (e) => console.log(`[${name} error]`, e.message));
  return new Promise((resolve) => ws.on('open', () => { console.log(`[${name}] connected`); resolve(ws); }));
}

(async () => {
  const a = await client('Harshal');
  a.send(JSON.stringify({ action: 'setName', name: 'Harshal' }));
  await wait(1500);
  const b = await client('Bob');
  b.send(JSON.stringify({ action: 'setName', name: 'Bob' }));
  await wait(1500);
  a.send(JSON.stringify({ action: 'sendPublic', message: 'hello everyone' }));
  await wait(1500);
  b.send(JSON.stringify({ action: 'sendPrivate', to: 'Harshal', message: 'hi privately' }));
  await wait(1500);
  b.close();
  console.log('[Bob] disconnected');
  await wait(2000);
  a.close();
  console.log('TEST DONE');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
