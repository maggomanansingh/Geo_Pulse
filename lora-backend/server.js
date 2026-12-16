require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const receiverRoutes = require('./routes/receiverRoutes');
const transmitterRoutes = require('./routes/transmitterRoutes');
const telemetryRoutes = require('./routes/telemetryRoutes');
const alertRoutes = require('./routes/alertRoutes');

const app = express();
const server = http.createServer(app);
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const mobileUrl = process.env.MOBILE_URL || 'http://localhost:8081';
const allowedOrigins = [frontendUrl, mobileUrl].filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

const sessionMiddleware = session({
  name: 'lora.sid',
  secret: process.env.SESSION_SECRET || 'development-only-change-me',
  resave: false,
  saveUninitialized: false,
  store: process.env.MONGODB_URI ? MongoStore.create({ mongoUrl: process.env.MONGODB_URI, collectionName: 'sessions', ttl: 60 * 60 * 24 * 7 }) : undefined,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
});
app.use(sessionMiddleware);

const io = new Server(server, { cors: { origin: allowedOrigins, credentials: true } });
app.locals.io = io;

io.use((socket, next) => sessionMiddleware(socket.request, {}, next));
io.on('connection', (socket) => {
  const userId = socket.request.session?.userId;
  if (!userId) return socket.disconnect(true);
  socket.join(`user:${userId}`);
});



app.get('/api/health', (req, res) => res.json({ success: true, service: 'lora-tracking-backend', time: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/receivers', receiverRoutes);
app.use('/api/transmitters', transmitterRoutes);
app.use('/api/telemetry', telemetryRoutes);
app.use('/api/alerts', alertRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ success: false, message: status === 500 ? 'Internal server error.' : err.message });
});

const port = Number(process.env.PORT || 5000);
connectDB().then(() => {
  server.listen(port, () => console.log(`Backend listening on http://localhost:${port}`));
}).catch((error) => {
  console.error('Startup failed:', error.message);
  process.exit(1);
});
