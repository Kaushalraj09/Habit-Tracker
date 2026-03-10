const http = require('http');

http.get('http://localhost:4200', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log('HTML fetched successfully, length:', data.length));
}).on('error', err => console.log('Server not responding:', err.message));
