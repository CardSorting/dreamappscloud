# DreamFast Development Server Guide

## Overview

This guide explains how to properly start, stop, and manage your DreamFast development servers (frontend and backend) with automatic cleanup to prevent orphaned processes.

## 🚀 Quick Start

### Start Both Servers

```bash
# Using npm script (recommended)
npm run dev:full

# Or using the script directly
./scripts/dev-server.sh start
```

### Stop All Servers

```bash
# Using npm script
npm run dev:stop

# Or using the script directly
./scripts/dev-server.sh stop
```

### Clean Up Orphaned Processes

```bash
# Using npm script
npm run dev:cleanup

# Or using the script directly
./scripts/cleanup-servers.sh --force
```

## 📋 Available Commands

### NPM Scripts (Recommended)

| Command               | Description                     |
| --------------------- | ------------------------------- |
| `npm run dev`         | Start Next.js frontend only     |
| `npm run dev:full`    | Start both frontend and backend |
| `npm run dev:stop`    | Stop all servers                |
| `npm run dev:restart` | Restart all servers             |
| `npm run dev:status`  | Check server status             |
| `npm run dev:cleanup` | Clean up orphaned processes     |

### Direct Script Commands

| Command                           | Description                 |
| --------------------------------- | --------------------------- |
| `./scripts/dev-server.sh start`   | Start both servers          |
| `./scripts/dev-server.sh stop`    | Stop all servers            |
| `./scripts/dev-server.sh restart` | Restart all servers         |
| `./scripts/dev-server.sh status`  | Check server status         |
| `./scripts/cleanup-servers.sh`    | Clean up orphaned processes |

## 🔧 Features

### ✅ **Automatic Process Management**

- PID file tracking for both servers
- Graceful shutdown handling
- Automatic cleanup on exit
- Signal handling (Ctrl+C)

### ✅ **Port Management**

- Automatic port conflict detection
- Clean port cleanup
- Port status monitoring

### ✅ **Logging**

- Separate log files for frontend and backend
- Colored console output
- Process status monitoring

### ✅ **Error Handling**

- Process failure detection
- Automatic retry mechanisms
- Comprehensive error messages

## 📁 File Structure

```
dreamappscloud/
├── scripts/
│   ├── dev-server.sh          # Main development server manager
│   ├── cleanup-servers.sh     # Cleanup script for orphaned processes
│   └── setup-dev.sh          # Development environment setup
├── logs/
│   ├── frontend.log           # Frontend server logs
│   └── backend.log            # Backend server logs
├── .backend.pid               # Backend process ID (auto-generated)
├── .frontend.pid              # Frontend process ID (auto-generated)
└── package.json               # Updated with new scripts
```

## 🛠️ Setup Instructions

### 1. Initial Setup

```bash
# Run the setup script (first time only)
./scripts/setup-dev.sh --clean --install

# Or manually make scripts executable
chmod +x scripts/*.sh
```

### 2. Start Development

```bash
# Start both servers
npm run dev:full

# Check status
npm run dev:status
```

### 3. Access Your Application

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **Django Admin**: http://localhost:8000/admin

## 🔍 Monitoring and Troubleshooting

### Check Server Status

```bash
npm run dev:status
```

### View Logs

```bash
# Frontend logs
tail -f logs/frontend.log

# Backend logs
tail -f logs/backend.log

# Both logs
tail -f logs/*.log
```

### Common Issues

#### Port Already in Use

```bash
# Clean up and restart
npm run dev:cleanup
npm run dev:full
```

#### Servers Won't Start

```bash
# Check for orphaned processes
./scripts/cleanup-servers.sh --force

# Check logs for errors
tail -f logs/frontend.log logs/backend.log
```

#### Permission Issues

```bash
# Make scripts executable
chmod +x scripts/*.sh
```

## 🎯 Best Practices

### Development Workflow

1. **Start servers**: `npm run dev:full`
2. **Develop your code** (hot reloading enabled)
3. **Stop servers**: `Ctrl+C` or `npm run dev:stop`
4. **Clean up if needed**: `npm run dev:cleanup`

### Before Committing

```bash
# Stop all servers
npm run dev:stop

# Clean up any orphaned processes
npm run dev:cleanup

# Run quality checks
npm run quality
```

### VS Code Integration

The setup script creates VS Code configurations for:

- Debugging Next.js applications
- Running development tasks
- Integrated terminal support

## 🔄 Server Lifecycle

### Startup Process

1. Check requirements and dependencies
2. Clean up any existing processes
3. Start Django backend server (port 8000)
4. Start Next.js frontend server (port 3000)
5. Create PID files for tracking
6. Display status and URLs

### Shutdown Process

1. Receive interrupt signal (Ctrl+C)
2. Stop backend server gracefully
3. Stop frontend server gracefully
4. Clean up PID files
5. Kill any remaining processes
6. Exit cleanly

## 📊 Process Management

### PID Files

- `.backend.pid` - Contains Django server process ID
- `.frontend.pid` - Contains Next.js server process ID
- Automatically created and cleaned up

### Signal Handling

- `SIGINT` (Ctrl+C) - Graceful shutdown
- `SIGTERM` - Graceful shutdown
- Automatic cleanup on script exit

## 🚨 Emergency Cleanup

If servers get stuck or won't stop:

```bash
# Force cleanup everything
./scripts/cleanup-servers.sh --force

# Or manually kill processes
lsof -ti:3000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
pkill -f "next dev"
pkill -f "manage.py runserver"
```

## 📝 Environment Variables

Create a `.env.local` file for local development:

```bash
# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# Backend (in dreamfast_django/.env)
DEBUG=True
SECRET_KEY=your-django-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1
```

## 🎉 Success!

Your DreamFast development environment is now properly configured with:

- ✅ Automatic server management
- ✅ Clean process handling
- ✅ Port conflict resolution
- ✅ Comprehensive logging
- ✅ Easy-to-use commands
- ✅ VS Code integration

**Happy coding!** 🚀

---

For issues or questions, check the logs first, then refer to the troubleshooting section above.
