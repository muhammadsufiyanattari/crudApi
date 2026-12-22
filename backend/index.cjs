// Small local teaching API. No external database or backend packages required.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const dbPath = process.env.POSTS_DB_PATH || path.join(__dirname, 'db.json');
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');
  const send = (status, data) => { res.statusCode = status; res.end(JSON.stringify(data)); };
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  const match = new URL(req.url, 'http://localhost').pathname.match(/^\/api\/posts(?:\/(\d+))?\/?$/);
  if (!match) return send(404, { message: 'Endpoint not found' });
  const id = match[1] ? Number(match[1]) : null;
  try {
    let payload;
    if (['POST', 'PUT'].includes(req.method)) {
      let body = '';
      for await (const chunk of req) { body += chunk; if (body.length > 100000) return send(413, { message: 'Payload too large' }); }
      try { payload = JSON.parse(body); } catch { return send(400, { message: 'Invalid JSON' }); }
      if (!payload || !['post_title','post_author','post_content'].every(key => typeof payload[key] === 'string' && payload[key].trim())) return send(400, { message: 'Title, author and content are required' });
    }
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const index = db.posts.findIndex(post => post.id === id);
    const save = () => { fs.writeFileSync(dbPath + '.tmp', JSON.stringify(db, null, 2)); fs.renameSync(dbPath + '.tmp', dbPath); };
    if (req.method === 'GET') return id === null ? send(200, { results: db.posts }) : index < 0 ? send(404, { message: 'Post not found' }) : send(200, { results: db.posts[index] });
    if (req.method === 'POST' && id === null) { const post = { ...payload, id: Math.max(db.lastId || 0, ...db.posts.map(p => p.id)) + 1 }; db.lastId = post.id; db.posts.push(post); save(); return send(201, { results: post }); }
    if (id !== null && index < 0) return send(404, { message: 'Post not found' });
    if (req.method === 'PUT' && id !== null) { db.posts[index] = { ...payload, id }; save(); return send(200, { results: db.posts[index] }); }
    if (req.method === 'DELETE' && id !== null) { db.posts.splice(index, 1); save(); return send(200, { message: 'Post deleted' }); }
    return send(405, { message: 'Method not allowed' });
  } catch (error) { console.error(error); return send(500, { message: 'Local API error' }); }
});
server.listen(Number(process.env.API_PORT || 3001), '127.0.0.1', () => console.log('Posts API running on port ' + server.address().port));
