#!/bin/bash

# Django RBAC Integration Setup Script
# This script helps set up the integration between Next.js and Django RBAC

echo "🚀 Setting up Django RBAC Integration..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "Please run this script from the Next.js project root directory"
    exit 1
fi

print_status "Setting up environment variables..."

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    print_status "Creating .env.local file..."
    cat > .env.local << EOF
# Django Backend Configuration
NEXT_PUBLIC_DJANGO_URL=http://localhost:8000
NEXT_PUBLIC_API_TIMEOUT=30000

# NextAuth.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Database Configuration (for NextAuth.js)
DATABASE_URL=file:./db.sqlite
EOF
    print_success "Created .env.local file"
else
    print_warning ".env.local already exists. Please manually add Django configuration:"
    echo "NEXT_PUBLIC_DJANGO_URL=http://localhost:8000"
    echo "NEXT_PUBLIC_API_TIMEOUT=30000"
fi

print_status "Checking Django backend..."

# Check if Django server is running
if curl -s http://localhost:8000/api/health/ > /dev/null 2>&1; then
    print_success "Django backend is running on port 8000"
else
    print_warning "Django backend is not running on port 8000"
    print_status "Please start Django server:"
    echo "cd /Users/bozoegg/Desktop/dreamfast_django"
    echo "python manage.py runserver 8000"
fi

print_status "Installing dependencies..."

# Install Next.js dependencies
if [ -f "package.json" ]; then
    npm install
    print_success "Next.js dependencies installed"
else
    print_error "package.json not found"
    exit 1
fi

print_status "Testing Django RBAC API endpoints..."

# Test Django RBAC endpoints
test_endpoint() {
    local endpoint=$1
    local description=$2
    
    if curl -s "http://localhost:8000/api${endpoint}" > /dev/null 2>&1; then
        print_success "✓ ${description}"
    else
        print_error "✗ ${description}"
    fi
}

test_endpoint "/auth/check-admin-access/" "Admin access check endpoint"
test_endpoint "/admin/setup/check/" "System setup check endpoint"
test_endpoint "/admin/roles/" "Roles management endpoint"
test_endpoint "/admin/users/" "Users management endpoint"

print_status "Setup complete! 🎉"

echo ""
echo "Next steps:"
echo "1. Start Django backend: cd /Users/bozoegg/Desktop/dreamfast_django && python manage.py runserver 8000"
echo "2. Start Next.js frontend: npm run dev"
echo "3. Visit http://localhost:3000/admin-setup to set up the system"
echo "4. Test the integration using the INTEGRATION_TEST_GUIDE.md"
echo ""
echo "For troubleshooting, check:"
echo "- Django server logs"
echo "- Next.js console for errors"
echo "- Network tab in browser dev tools"
echo ""
print_success "Happy coding! 🚀"
