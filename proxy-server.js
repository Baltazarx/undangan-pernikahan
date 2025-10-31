const http = require('http');
const https = require('https');
const { URL } = require('url');

// Ganti target API kamu di sini saat butuh proxy
const API_TARGET = 'http://127.0.0.1:9999';
const PROXY_PORT = 3001;

// Helper untuk forward request
function forwardRequest(clientReq, clientRes) {
    const targetUrl = new URL(API_TARGET + clientReq.url);
    const options = {
        hostname: targetUrl.hostname,
        port: targetUrl.port || 443,
        path: targetUrl.pathname + targetUrl.search,
        method: clientReq.method,
        headers: { ...clientReq.headers }
    };

    // Remove hop-by-hop headers
    delete options.headers['host'];
    delete options.headers['connection'];
    delete options.headers['transfer-encoding'];
    delete options.headers['upgrade'];
    delete options.headers['keep-alive'];

    const proxyReq = https.request(options, (proxyRes) => {
        // Tambahin CORS headers
        clientRes.writeHead(proxyRes.statusCode, {
            ...proxyRes.headers,
            'Access-Control-Allow-Origin': 'http://127.0.0.1:8000',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Requested-With,x-access-key',
            'Access-Control-Allow-Credentials': 'true',
            'Access-Control-Max-Age': '86400'
        });

        proxyRes.pipe(clientRes);
    });

    proxyReq.on('error', (err) => {
        console.error('Proxy error:', err);
        clientRes.writeHead(500);
        clientRes.end('Proxy Error: ' + err.message);
    });

    // Pipe request body ke proxy
    clientReq.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
    // Hanya handle /api routes
    if (!req.url.startsWith('/api')) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found. Proxy only handles /api/* routes.');
        return;
    }

    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
        res.writeHead(200, {
            'Access-Control-Allow-Origin': 'http://127.0.0.1:8000',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Requested-With,x-access-key',
            'Access-Control-Allow-Credentials': 'true',
            'Access-Control-Max-Age': '86400',
            'Content-Length': '0'
        });
        res.end();
        return;
    }

    // Forward request ke API
    forwardRequest(req, res);
});

server.listen(PROXY_PORT, () => {
    console.log(`✅ Proxy server running on http://127.0.0.1:${PROXY_PORT}`);
    console.log(`📡 Forwarding requests to ${API_TARGET}`);
    console.log(`🔧 Use this URL in your data-url: http://127.0.0.1:${PROXY_PORT}/`);
});

