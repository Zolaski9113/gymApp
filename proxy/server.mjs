import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const envPath = join(projectRoot, 'proxy', '.env');

if (existsSync(envPath)) {
  const content = readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separatorIndex = line.indexOf('=');
    if (separatorIndex <= 0) continue;
    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

const PORT = Number(process.env.PORT || 8787);
const API_KEY = process.env.EXERCISEDB_API_KEY;
const API_HOST = process.env.EXERCISEDB_API_HOST || 'edb-with-videos-and-images-by-ascendapi.p.rapidapi.com';
const API_BASE_URL = (process.env.EXERCISEDB_API_BASE_URL || 'https://edb-with-videos-and-images-by-ascendapi.p.rapidapi.com/api/v1').replace(/\/+$/, '');

if (!API_KEY) {
  console.error('Missing EXERCISEDB_API_KEY in proxy/.env');
  process.exit(1);
}

const allowedPathPatterns = [
  /^\/api\/v1\/liveness$/,
  /^\/api\/v1\/exercises$/,
  /^\/api\/v1\/exercises\/search$/,
  /^\/api\/v1\/exercises\/[^/]+$/,
  /^\/api\/v1\/bodyparts$/,
  /^\/api\/v1\/equipments$/,
  /^\/api\/v1\/exercisetypes$/,
  /^\/api\/v1\/muscles$/,
];

const isAllowedPath = (pathname) => allowedPathPatterns.some((pattern) => pattern.test(pathname));

const sendJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  response.end(JSON.stringify(payload));
};

const server = createServer(async (request, response) => {
  if (!request.url) {
    sendJson(response, 400, { error: 'Missing URL' });
    return;
  }

  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    response.end();
    return;
  }

  if (request.method !== 'GET') {
    sendJson(response, 405, { error: 'Method not allowed' });
    return;
  }

  const incomingUrl = new URL(request.url, `http://${request.headers.host}`);

  if (!isAllowedPath(incomingUrl.pathname)) {
    sendJson(response, 403, { error: 'Path not allowed' });
    return;
  }

  const upstreamUrl = `${API_BASE_URL}${incomingUrl.pathname.replace(/^\/api\/v1/, '')}${incomingUrl.search}`;

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'x-rapidapi-key': API_KEY,
        'x-rapidapi-host': API_HOST,
      },
    });

    const text = await upstreamResponse.text();
    response.writeHead(upstreamResponse.status, {
      'Content-Type': upstreamResponse.headers.get('content-type') || 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    response.end(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown proxy error';
    sendJson(response, 502, { error: message });
  }
});

server.listen(PORT, () => {
  console.log(`ExerciseDB proxy listening on http://localhost:${PORT}/api/v1`);
});