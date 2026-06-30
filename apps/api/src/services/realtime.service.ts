import { Response } from 'express';

interface Client {
  id: number;
  res: Response;
}

let clients: Client[] = [];
let nextClientId = 0;

export const registerRealtimeClient = (res: Response) => {
  const headers = {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache',
    'Access-Control-Allow-Origin': '*'
  };
  res.writeHead(200, headers);

  const clientId = nextClientId++;
  const newClient = { id: clientId, res };
  clients.push(newClient);

  // Send connection confirmation
  res.write(`data: ${JSON.stringify({ type: 'connected', clientId })}\n\n`);

  // Keep connection alive with a periodic ping every 30 seconds
  const pingInterval = setInterval(() => {
    res.write(`data: ${JSON.stringify({ type: 'ping' })}\n\n`);
  }, 30000);

  res.on('close', () => {
    clearInterval(pingInterval);
    clients = clients.filter(c => c.id !== clientId);
  });
};

export const broadcastEvent = (type: string, data: any = {}) => {
  const payload = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
  clients.forEach(c => {
    c.res.write(`data: ${payload}\n\n`);
  });
};
