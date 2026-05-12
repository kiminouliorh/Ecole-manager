import { spawn } from 'child_process';

function start() {
  const srv = spawn('node', ['.next/standalone/server.js'], {
    stdio: ['inherit', 'inherit', 'inherit'],
    env: { ...process.env, NODE_ENV: 'production', PORT: '3000' }
  });
  srv.on('exit', (code) => {
    console.log('Server exited (' + code + '), restarting...');
    setTimeout(start, 2000);
  });
}
start();
