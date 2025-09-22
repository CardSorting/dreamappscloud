#!/usr/bin/env node

const { spawn } = require('child_process')
const { exec } = require('child_process')

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
}

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`)
}

function logError(message) {
  log(`❌ ${message}`, colors.red)
}

function logSuccess(message) {
  log(`✅ ${message}`, colors.green)
}

function logInfo(message) {
  log(`ℹ️  ${message}`, colors.blue)
}

function logWarning(message) {
  log(`⚠️  ${message}`, colors.yellow)
}

/**
 * Kill processes using specified ports
 */
function killPortProcesses(ports) {
  return new Promise((resolve) => {
    const commands = ports.map(port => 
      `lsof -ti:${port} | xargs kill -9 2>/dev/null || true`
    )
    
    const allCommands = commands.join(' && ')
    
    exec(allCommands, (error, stdout, stderr) => {
      if (error && !error.message.includes('No such process')) {
        logWarning(`Some processes may not have been killed: ${error.message}`)
      }
      resolve()
    })
  })
}

/**
 * Check if ports are available
 */
function checkPortsAvailable(ports) {
  return new Promise((resolve) => {
    const promises = ports.map(port => {
      return new Promise((resolvePort) => {
        const net = require('net')
        const server = net.createServer()
        
        server.listen(port, () => {
          server.close(() => resolvePort(true))
        })
        
        server.on('error', () => resolvePort(false))
      })
    })
    
    Promise.all(promises).then(results => {
      const available = results.every(result => result)
      resolve(available)
    })
  })
}

/**
 * Main function
 */
async function main() {
  log('🚀 Starting DreamBees Art production server with port cleanup...', colors.bright)
  
  const port = process.env.PORT || 3000
  const portsToCheck = [port, 3001, 8080, 8000]
  
  // Check if ports are available
  logInfo(`Checking port availability (target port: ${port})...`)
  const portsAvailable = await checkPortsAvailable(portsToCheck)
  
  if (!portsAvailable) {
    logWarning('Some ports are in use, attempting to free them...')
    await killPortProcesses(portsToCheck)
    
    // Wait a moment for processes to die
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Check again
    const portsAvailableAfter = await checkPortsAvailable(portsToCheck)
    if (!portsAvailableAfter) {
      logError('Could not free all required ports. Please manually kill processes using these ports:')
      portsToCheck.forEach(portToCheck => {
        log(`  - Port ${portToCheck}`, colors.yellow)
      })
      log('You can use: lsof -ti:PORT | xargs kill -9', colors.cyan)
      process.exit(1)
    }
  }
  
  logSuccess('All ports are available!')
  
  // Start the Next.js production server
  logInfo('Starting Next.js production server...')
  
  const nextStart = spawn('npm', ['start'], {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env }
  })
  
  // Handle process signals for graceful shutdown
  function gracefulShutdown(signal) {
    log(`\n🛑 Received ${signal}, shutting down gracefully...`, colors.yellow)
    
    // Kill the Next.js process
    if (nextStart && !nextStart.killed) {
      nextStart.kill('SIGTERM')
      
      // Force kill after 15 seconds if it doesn't respond
      setTimeout(() => {
        if (!nextStart.killed) {
          logWarning('Force killing Next.js process...')
          nextStart.kill('SIGKILL')
        }
      }, 15000)
    }
    
    // Clean up ports
    setTimeout(async () => {
      logInfo('Cleaning up ports...')
      await killPortProcesses(portsToCheck)
      logSuccess('Port cleanup complete')
      process.exit(0)
    }, 3000)
  }
  
  // Register signal handlers (only if not already handled by graceful shutdown)
  if (process.listenerCount('SIGINT') === 0) {
    process.on('SIGINT', () => gracefulShutdown('SIGINT'))
  }
  if (process.listenerCount('SIGTERM') === 0) {
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
  }
  if (process.listenerCount('SIGUSR2') === 0) {
    process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2'))
  }
  
  // Handle process exit
  process.on('exit', () => {
    log('👋 Production server stopped', colors.cyan)
  })
  
  // Handle Next.js process exit
  nextStart.on('exit', (code) => {
    if (code !== 0) {
      logError(`Next.js process exited with code ${code}`)
    } else {
      logSuccess('Next.js process exited gracefully')
    }
  })
  
  logSuccess('Production server started!')
  log(`🌐 Server will be available at: http://localhost:${port}`, colors.cyan)
  log('💡 Press Ctrl+C to stop the server', colors.magenta)
}

// Handle uncaught exceptions (only if not already handled by graceful shutdown)
if (process.listenerCount('uncaughtException') === 0) {
  process.on('uncaughtException', (error) => {
    logError(`Uncaught Exception: ${error.message}`)
    process.exit(1)
  })
}

if (process.listenerCount('unhandledRejection') === 0) {
  process.on('unhandledRejection', (reason, promise) => {
    logError(`Unhandled Rejection at: ${promise}, reason: ${reason}`)
    process.exit(1)
  })
}

// Run the main function
main().catch((error) => {
  logError(`Failed to start production server: ${error.message}`)
  process.exit(1)
})
