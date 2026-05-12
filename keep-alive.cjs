// keep-alive.mjs - Starts Next.js and restarts it if it crashes
const { spawn } = require('child_process');

function start() {
  const srv = spawn('node', ['.next/standalone/server.js'], {
    stdio: ['inherit', 'inherit', 'inherit'],
    env: { ...process.env, NODE_ENV: 'production', PORT: '3000' }
  });
  srv.on('exit', (code) => {
    console.log('Server exited (' + code + '), restarting in 3s...');
    setTimeout(start, 3000);
  });
  return srv;
}

const server = start();

// Keep process alive
setInterval(() => {}, 60000);
