#!/bin/bash
cd /home/z/my-project
while true; do
  echo "Starting Next.js on port 3000 at $(date)"
  NODE_ENV=production PORT=3000 node .next/standalone/server.js 2>&1
  echo "Server exited, restarting in 3s..."
  sleep 3
done
