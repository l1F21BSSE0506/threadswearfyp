const express = require('express');
const path = require('path');
const http = require('http');
const cors = require('cors');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const passport = require('passport');
const MongoStore = require('connect-mongo');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});
app.set('io', io);

// Basic health route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Session store
const sessionOptions = {
  secret: process.env.SESSION_SECRET || 'changeme',
  resave: false,
  saveUninitialized: false,
  rolling: true, // refresh cookie on activity
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // true behind HTTPS
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000, // 15 minutes inactivity timeout
  },
};
if (process.env.MONGO_URI) {
  sessionOptions.store = MongoStore.create({ mongoUrl: process.env.MONGO_URI });
}
const sessionMiddleware = session(sessionOptions);
app.use(sessionMiddleware);

// Passport init (Google strategy will be configured later)
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/products', require('./routes/products'));
app.use('/bids', require('./routes/bids'));
app.use('/orders', require('./routes/orders'));
app.use('/chat', require('./routes/chat'));
app.use('/users', require('./routes/users'));
app.use('/upload', require('./routes/upload'));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Socket.IO share session
io.engine.use((req, res, next) => {
  sessionMiddleware(req, {}, next);
});

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  // Track room membership by userId for delivery monitoring
  socket.data.userId = undefined;
  const roomMembers = app.get('roomMembers') || new Map();
  app.set('roomMembers', roomMembers);
  socket.on('join:product', (productId) => {
    if (productId) {
      socket.join(String(productId));
    }
  });
  socket.on('join:room', (payload) => {
    const room = typeof payload === 'string' ? payload : payload?.room;
    const userId = typeof payload === 'object' ? payload?.userId : undefined;
    if (room) {
      socket.join(String(room));
      if (userId) {
        socket.data.userId = String(userId);
        const key = String(room);
        const current = roomMembers.get(key) || new Map();
        const count = current.get(socket.data.userId) || 0;
        current.set(socket.data.userId, count + 1);
        roomMembers.set(key, current);
      }
    }
  });
  socket.on('chat:typing', (payload) => {
    const { room, userId } = payload || {};
    if (room) {
      io.to(String(room)).emit('chat:typing', { room: String(room), userId: userId ? String(userId) : undefined });
    }
  });
  socket.on('disconnect', () => {
    // Clean up membership counts
    try {
      const roomIds = Array.from(socket.rooms || []);
      const uid = socket.data.userId;
      if (uid) {
        for (const rid of roomIds) {
          const m = roomMembers.get(String(rid));
          if (m && m.has(uid)) {
            const c = m.get(uid) - 1;
            if (c <= 0) m.delete(uid); else m.set(uid, c);
            roomMembers.set(String(rid), m);
          }
        }
      }
    } catch (e) {}
    console.log('socket disconnected', socket.id)
  });
});

// Database connection
async function start() {
  try {
    if (!process.env.MONGO_URI) {
      console.warn('MONGO_URI not set. Set it in .env to enable DB.');
    } else {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('MongoDB connected');
      // Seed admin if not exists
      const { seedAdmin } = require('./seedAdmin');
      await seedAdmin();
    }

    const port = process.env.PORT || 5000;
    server.listen(port, () => {
      console.log(`API server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();