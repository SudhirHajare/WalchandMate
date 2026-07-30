const path = require('path');
const express = require('express');
const http = require('http');
const cors = require('cors');
const { initializeSocket } = require('./config/socket');
const routes = require('./routes');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use('/', routes);

// Serve React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}

initializeSocket(server);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n  🚀 WalchandMate server running on http://localhost:${PORT}\n`);
});
