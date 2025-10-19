// api/whitelist.js
// Vercel serverless handler with best-effort JSON persistence (may not persist on cold starts).
import fs from 'fs';
import path from 'path';

let MEMORY_WHITELIST = [];

// Helper: try to use data file if writable
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'whitelist.json');

function readFileList(){
  try{
    if(fs.existsSync(DATA_FILE)){
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const j = JSON.parse(raw || '{}');
      if(Array.isArray(j.users)) return j.users.map(String);
    }
  }catch(e){
    // ignore
  }
  return null;
}

function writeFileList(arr){
  try{
    if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: arr }, null, 2), 'utf8');
    return true;
  }catch(e){
    return false;
  }
}

export default async function handler(req, res) {
  // Try to read persistent file if available
  const fileList = readFileList();
  if(fileList) MEMORY_WHITELIST = fileList;

  if(req.method === 'GET'){
    return res.status(200).json({ users: MEMORY_WHITELIST });
  }

  if(req.method === 'POST'){
    const { username } = req.body || {};
    if(!username || typeof username !== 'string'){
      return res.status(400).json({ error: 'Missing username' });
    }
    // Convert username -> userId via Roblox API
    try{
      const resp = await fetch('https://users.roblox.com/v1/usernames/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [username] })
      });
      const data = await resp.json();
      if(!data || !data.data || !data.data[0] || !data.data[0].id){
        return res.status(404).json({ error: 'Username not found on Roblox' });
      }
      const id = String(data.data[0].id);
      if(!MEMORY_WHITELIST.includes(id)) MEMORY_WHITELIST.push(id);
      // try persist
      writeFileList(MEMORY_WHITELIST);
      return res.status(200).json({ ok: true, userid: id });
    }catch(err){
      console.error('Error /api/whitelist', err);
      return res.status(500).json({ error: 'Internal error' });
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}
