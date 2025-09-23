#!/bin/bash

# DreamFast Development Environment Setup
# =======================================
# This script sets up the development environment for DreamFast

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKEND_DIR="/Users/bozoegg/Desktop/dreamfast_django"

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
DreamFast Development Environment Setup

Usage: $0 [OPTIONS]

OPTIONS:
    --clean       Clean up existing processes before setup
    --install     Install dependencies (npm install)
    --migrate     Run Django migrations
    --help        Show this help message

EXAMPLES:
    $0                    # Basic setup
    $0 --clean           # Clean setup with process cleanup
    $0 --install         # Setup with dependency installation
    $0 --clean --install # Full clean setup

EOF
}

check_requirements() {
    log_info "Checking requirements..."

    # Check Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install Node.js first."
        exit 1
    fi

    # Check npm
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed. Please install npm first."
        exit 1
    fi

    # Check Python
    if ! command -v python3 &> /dev/null; then
        log_error "Python 3 is not installed. Please install Python 3 first."
        exit 1
    fi

    # Check if backend directory exists
    if [[ ! -d "$BACKEND_DIR" ]]; then
        log_error "Backend directory not found: $BACKEND_DIR"
        exit 1
    fi

    log_success "Requirements check passed"
}

cleanup_existing() {
    log_info "Cleaning up existing processes..."

    # Run cleanup script
    if [[ -f "$PROJECT_DIR/scripts/cleanup-servers.sh" ]]; then
        "$PROJECT_DIR/scripts/cleanup-servers.sh" --force
    else
        log_warning "Cleanup script not found, performing manual cleanup..."

        # Manual cleanup
        lsof -ti:3000 | xargs kill -9 2>/dev/null || true
        lsof -ti:8000 | xargs kill -9 2>/dev/null || true
        pkill -f "next dev" 2>/dev/null || true
        pkill -f "manage.py runserver" 2>/dev/null || true
    fi

    log_success "Cleanup completed"
}

install_dependencies() {
    log_info "Installing dependencies..."

    # Frontend dependencies
    cd "$PROJECT_DIR"
    if [[ -f "package.json" ]]; then
        log_info "Installing frontend dependencies..."
        npm install
        log_success "Frontend dependencies installed"
    else
        log_warning "package.json not found in frontend directory"
    fi

    # Backend dependencies
    cd "$BACKEND_DIR"
    if [[ -f "requirements.txt" ]]; then
        log_info "Installing backend dependencies..."
        pip install -r requirements.txt
        log_success "Backend dependencies installed"
    else
        log_warning "requirements.txt not found in backend directory"
    fi
}

run_migrations() {
    log_info "Running Django migrations..."

    cd "$BACKEND_DIR"

    if [[ -f "manage.py" ]]; then
        python manage.py migrate
        log_success "Django migrations completed"
    else
        log_warning "manage.py not found in backend directory"
    fi
}

setup_directories() {
    log_info "Setting up directories..."

    # Create necessary directories
    mkdir -p "$PROJECT_DIR/logs"
    mkdir -p "$PROJECT_DIR/.vscode"

    # Create .gitignore entries if they don't exist
    GITIGNORE="$PROJECT_DIR/.gitignore"
    if [[ -f "$GITIGNORE" ]]; then
        # Add entries if they don't exist
        grep -q "logs/" "$GITIGNORE" || echo "logs/" >> "$GITIGNORE"
        grep -q ".backend.pid" "$GITIGNORE" || echo ".backend.pid" >> "$GITIGNORE"
        grep -q ".frontend.pid" "$GITIGNORE" || echo ".frontend.pid" >> "$GITIGNORE"
    fi

    log_success "Directories setup completed"
}

create_vscode_config() {
    log_info "Creating VS Code configuration..."

    VSCODE_DIR="$PROJECT_DIR/.vscode"
    mkdir -p "$VSCODE_DIR"

    # Create launch.json for debugging
    cat > "$VSCODE_DIR/launch.json" << 'EOF'
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Next.js: debug server-side",
            "type": "node",
            "request": "launch",
            "program": "${workspaceFolder}/node_modules/next/dist/bin/next",
            "args": ["dev"],
            "cwd": "${workspaceFolder}",
            "console": "integratedTerminal",
            "skipFiles": ["<node_internals>/**"]
        },
        {
            "name": "Next.js: debug client-side",
            "type": "chrome",
            "request": "launch",
            "url": "http://localhost:3000"
        }
    ]
}
EOF

    # Create tasks.json for build tasks
    cat > "$VSCODE_DIR/tasks.json" << 'EOF'
{
    "version": "2.0.0",
    "tasks": [
        {
            "label": "Start Development Servers",
            "type": "shell",
            "command": "./scripts/dev-server.sh",
            "args": ["start"],
            "group": "build",
            "presentation": {
                "echo": true,
                "reveal": "always",
                "focus": false,
                "panel": "new"
            },
            "problemMatcher": []
        },
        {
            "label": "Stop Development Servers",
            "type": "shell",
            "command": "./scripts/dev-server.sh",
            "args": ["stop"],
            "group": "build",
            "presentation": {
                "echo": true,
                "reveal": "always",
                "focus": false,
                "panel": "new"
            },
            "problemMatcher": []
        },
        {
            "label": "Cleanup Servers",
            "type": "shell",
            "command": "./scripts/cleanup-servers.sh",
            "args": ["--force"],
            "group": "build",
            "presentation": {
                "echo": true,
                "reveal": "always",
                "focus": false,
                "panel": "new"
            },
            "problemMatcher": []
        }
    ]
}
EOF

    log_success "VS Code configuration created"
}

show_usage_instructions() {
    log_success "🎉 Development environment setup completed!"
    echo
    log_info "Available commands:"
    echo
    echo "  Frontend only:"
    echo "    npm run dev              # Start Next.js only"
    echo
    echo "  Full development:"
    echo "    npm run dev:full         # Start both frontend and backend"
    echo "    npm run dev:stop         # Stop all servers"
    echo "    npm run dev:restart      # Restart all servers"
    echo "    npm run dev:status       # Check server status"
    echo "    npm run dev:cleanup      # Clean up orphaned processes"
    echo
    echo "  Manual scripts:"
    echo "    ./scripts/dev-server.sh start    # Start both servers"
    echo "    ./scripts/dev-server.sh stop     # Stop all servers"
    echo "    ./scripts/cleanup-servers.sh     # Clean up processes"
    echo
    log_info "Access your application:"
    echo "  Frontend: http://localhost:3000"
    echo "  Backend:  http://localhost:8000"
    echo
    log_info "Logs:"
    echo "  Frontend: logs/frontend.log"
    echo "  Backend:  logs/backend.log"
    echo
    log_warning "Press Ctrl+C in the terminal to stop all servers gracefully"
}

# Parse command line arguments
CLEAN=false
INSTALL=false
MIGRATE=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --clean)
            CLEAN=true
            shift
            ;;
        --install)
            INSTALL=true
            shift
            ;;
        --migrate)
            MIGRATE=true
            shift
            ;;
        --help)
            show_help
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Main execution
log_info "🚀 DreamFast Development Environment Setup"
echo

check_requirements

if [[ "$CLEAN" == true ]]; then
    cleanup_existing
fi

setup_directories

if [[ "$INSTALL" == true ]]; then
    install_dependencies
fi

if [[ "$MIGRATE" == true ]]; then
    run_migrations
fi

create_vscode_config

show_usage_instructions
