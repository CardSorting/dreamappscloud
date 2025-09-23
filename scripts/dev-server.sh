#!/bin/bash

# DreamFast Development Server Manager
# ====================================
# This script starts both frontend and backend servers with proper cleanup

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKEND_DIR="/Users/bozoegg/Desktop/dreamfast_django"
FRONTEND_DIR="$PROJECT_DIR"

# PID files for tracking processes
BACKEND_PID_FILE="$PROJECT_DIR/.backend.pid"
FRONTEND_PID_FILE="$PROJECT_DIR/.frontend.pid"
CLEANUP_SCRIPT="$PROJECT_DIR/scripts/cleanup-servers.sh"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

show_help() {
    cat << EOF
DreamFast Development Server Manager

Usage: $0 [COMMAND]

COMMANDS:
    start       Start both frontend and backend servers
    stop        Stop all running servers
    restart     Restart all servers
    status      Show status of servers
    cleanup     Clean up orphaned processes
    help        Show this help message

EXAMPLES:
    $0 start    # Start both servers
    $0 stop     # Stop all servers
    $0 restart  # Restart all servers
    $0 status   # Check server status

EOF
}

cleanup_processes() {
    log_info "Cleaning up any existing processes..."

    # Kill any existing processes on our ports
    if lsof -ti:3000 >/dev/null 2>&1; then
        log_warning "Killing process on port 3000..."
        lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    fi

    if lsof -ti:8000 >/dev/null 2>&1; then
        log_warning "Killing process on port 8000..."
        lsof -ti:8000 | xargs kill -9 2>/dev/null || true
    fi

    # Kill any Next.js processes
    pkill -f "next dev" 2>/dev/null || true

    # Kill any Django runserver processes
    pkill -f "manage.py runserver" 2>/dev/null || true

    # Remove PID files
    rm -f "$BACKEND_PID_FILE" "$FRONTEND_PID_FILE"

    sleep 2
    log_success "Cleanup completed"
}

start_backend() {
    log_info "Starting Django backend server..."

    if [[ ! -d "$BACKEND_DIR" ]]; then
        log_error "Backend directory not found: $BACKEND_DIR"
        return 1
    fi

    cd "$BACKEND_DIR"

    # Start Django server in background
    nohup python manage.py runserver 8000 > "$PROJECT_DIR/logs/backend.log" 2>&1 &
    BACKEND_PID=$!
    echo $BACKEND_PID > "$BACKEND_PID_FILE"

    # Wait a moment and check if it started successfully
    sleep 3
    if kill -0 $BACKEND_PID 2>/dev/null; then
        log_success "Backend server started (PID: $BACKEND_PID)"
        log_info "Backend URL: http://localhost:8000"
        log_info "Backend logs: $PROJECT_DIR/logs/backend.log"
    else
        log_error "Backend server failed to start"
        rm -f "$BACKEND_PID_FILE"
        return 1
    fi
}

start_frontend() {
    log_info "Starting Next.js frontend server..."

    cd "$FRONTEND_DIR"

    # Start Next.js server in background
    nohup npm run dev > "$PROJECT_DIR/logs/frontend.log" 2>&1 &
    FRONTEND_PID=$!
    echo $FRONTEND_PID > "$FRONTEND_PID_FILE"

    # Wait a moment and check if it started successfully
    sleep 5
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        log_success "Frontend server started (PID: $FRONTEND_PID)"
        log_info "Frontend URL: http://localhost:3000"
        log_info "Frontend logs: $PROJECT_DIR/logs/frontend.log"
    else
        log_error "Frontend server failed to start"
        rm -f "$FRONTEND_PID_FILE"
        return 1
    fi
}

stop_servers() {
    log_info "Stopping servers..."

    # Stop backend
    if [[ -f "$BACKEND_PID_FILE" ]]; then
        BACKEND_PID=$(cat "$BACKEND_PID_FILE")
        if kill -0 $BACKEND_PID 2>/dev/null; then
            log_info "Stopping backend server (PID: $BACKEND_PID)..."
            kill -TERM $BACKEND_PID 2>/dev/null || true
            sleep 2
            if kill -0 $BACKEND_PID 2>/dev/null; then
                kill -KILL $BACKEND_PID 2>/dev/null || true
            fi
        fi
        rm -f "$BACKEND_PID_FILE"
    fi

    # Stop frontend
    if [[ -f "$FRONTEND_PID_FILE" ]]; then
        FRONTEND_PID=$(cat "$FRONTEND_PID_FILE")
        if kill -0 $FRONTEND_PID 2>/dev/null; then
            log_info "Stopping frontend server (PID: $FRONTEND_PID)..."
            kill -TERM $FRONTEND_PID 2>/dev/null || true
            sleep 2
            if kill -0 $FRONTEND_PID 2>/dev/null; then
                kill -KILL $FRONTEND_PID 2>/dev/null || true
            fi
        fi
        rm -f "$FRONTEND_PID_FILE"
    fi

    # Clean up any remaining processes
    cleanup_processes

    log_success "All servers stopped"
}

show_status() {
    log_info "Server Status:"
    echo

    # Check backend
    if [[ -f "$BACKEND_PID_FILE" ]]; then
        BACKEND_PID=$(cat "$BACKEND_PID_FILE")
        if kill -0 $BACKEND_PID 2>/dev/null; then
            echo -e "  Backend:  ${GREEN}Running${NC} (PID: $BACKEND_PID) - http://localhost:8000"
        else
            echo -e "  Backend:  ${RED}Stopped${NC} (stale PID file)"
        fi
    else
        echo -e "  Backend:  ${RED}Stopped${NC}"
    fi

    # Check frontend
    if [[ -f "$FRONTEND_PID_FILE" ]]; then
        FRONTEND_PID=$(cat "$FRONTEND_PID_FILE")
        if kill -0 $FRONTEND_PID 2>/dev/null; then
            echo -e "  Frontend: ${GREEN}Running${NC} (PID: $FRONTEND_PID) - http://localhost:3000"
        else
            echo -e "  Frontend: ${RED}Stopped${NC} (stale PID file)"
        fi
    else
        echo -e "  Frontend: ${RED}Stopped${NC}"
    fi

    # Check ports
    echo
    if lsof -ti:3000 >/dev/null 2>&1; then
        echo -e "  Port 3000: ${GREEN}In use${NC}"
    else
        echo -e "  Port 3000: ${YELLOW}Free${NC}"
    fi

    if lsof -ti:8000 >/dev/null 2>&1; then
        echo -e "  Port 8000: ${GREEN}In use${NC}"
    else
        echo -e "  Port 8000: ${YELLOW}Free${NC}"
    fi
}

setup_environment() {
    log_info "Setting up development environment..."

    # Create logs directory
    mkdir -p "$PROJECT_DIR/logs"

    # Create cleanup script
    cat > "$CLEANUP_SCRIPT" << 'EOF'
#!/bin/bash
# Cleanup script for DreamFast servers

echo "🧹 Cleaning up DreamFast servers..."

# Kill processes on ports
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:8000 | xargs kill -9 2>/dev/null || true

# Kill specific processes
pkill -f "next dev" 2>/dev/null || true
pkill -f "manage.py runserver" 2>/dev/null || true

# Remove PID files
rm -f .backend.pid .frontend.pid

echo "✅ Cleanup completed"
EOF

    chmod +x "$CLEANUP_SCRIPT"

    log_success "Environment setup completed"
}

# Signal handlers for graceful shutdown
cleanup_on_exit() {
    log_warning "Received interrupt signal, shutting down servers..."
    stop_servers
    exit 0
}

trap cleanup_on_exit SIGINT SIGTERM

# Main execution
case "${1:-start}" in
    start)
        setup_environment
        cleanup_processes
        start_backend
        start_frontend
        echo
        log_success "🚀 All servers started successfully!"
        echo
        log_info "Access your application:"
        echo "  Frontend: http://localhost:3000"
        echo "  Backend:  http://localhost:8000"
        echo
        log_info "Management commands:"
        echo "  Stop servers: $0 stop"
        echo "  Check status: $0 status"
        echo "  View logs: tail -f logs/backend.log logs/frontend.log"
        echo
        log_warning "Press Ctrl+C to stop all servers"

        # Keep script running and wait for interrupt
        while true; do
            sleep 1
        done
        ;;
    stop)
        stop_servers
        ;;
    restart)
        stop_servers
        sleep 2
        $0 start
        ;;
    status)
        show_status
        ;;
    cleanup)
        cleanup_processes
        ;;
    help)
        show_help
        ;;
    *)
        log_error "Unknown command: $1"
        show_help
        exit 1
        ;;
esac
