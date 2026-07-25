const http = require('http');
const https = require('https');
const url = require('url');

const PORT = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
    // استخراج URL مقصد از کوئری استرینگ (مثلاً ?url=https://google.com)
    const targetUrl = req.url.split('?url=')[1];

    if (!targetUrl) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('خطا: لطفاً آدرس مقصد را در پارامتر url وارد کنید. مثال: ?url=https://example.com');
    }

    const parsedUrl = url.parse(targetUrl);

    const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
        path: parsedUrl.path,
        method: req.method,
        headers: { ...req.headers, host: parsedUrl.hostname }
    };

    const proxyReq = (parsedUrl.protocol === 'https:' ? https : http).request(options, (proxyRes) => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res);
    });

    proxyReq.on('error', (e) => {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`خطا در اتصال به مقصد: ${e.message}`);
    });

    req.pipe(proxyReq);
});

server.listen(PORT, () => {
    console.log(`Proxy server is running on port ${PORT}`);
});
