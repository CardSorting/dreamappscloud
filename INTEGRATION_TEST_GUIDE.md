# Next.js to Django RBAC Integration Test Guide

This guide will help you test the integration between your Next.js admin panel and the Django RBAC backend.

## Prerequisites

1. **Django Backend Running**: Django server should be running on `http://localhost:8000`
2. **Next.js Frontend Running**: Next.js server should be running on `http://localhost:3000`
3. **Environment Variables**: Properly configured in `.env.local`

## Step 1: Environment Setup

### Create `.env.local` file in Next.js project root:

```env
# Django Backend Configuration
NEXT_PUBLIC_DJANGO_URL=http://localhost:8000
NEXT_PUBLIC_API_TIMEOUT=30000

# NextAuth.js Configuration (keep existing)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Database Configuration (for NextAuth.js - keep existing)
DATABASE_URL=file:./db.sqlite
```

## Step 2: Start Both Servers

### Terminal 1 - Django Backend:
```bash
cd /Users/bozoegg/Desktop/dreamfast_django
python manage.py runserver 8000
```

### Terminal 2 - Next.js Frontend:
```bash
cd /Users/bozoegg/Desktop/dreamappscloud
npm run dev
```

## Step 3: Test Django Backend

### Test Django RBAC API endpoints directly:

```bash
# Test admin access check
curl http://localhost:8000/api/auth/check-admin-access/

# Test system setup check
curl http://localhost:8000/api/admin/setup/check/

# Test roles endpoint
curl http://localhost:8000/api/admin/roles/

# Test users endpoint
curl http://localhost:8000/api/admin/users/
```

Expected responses should be JSON with proper error messages (since no authentication is provided).

## Step 4: Test Next.js Admin Panel

### 4.1 Test Admin Setup Page

1. **Navigate to**: `http://localhost:3000/admin-setup`
2. **Expected Behavior**: 
   - Should show loading animation
   - Should check Django backend for setup status
   - Should display appropriate setup form or "already set up" message

### 4.2 Test Admin Access Check

1. **Navigate to**: `http://localhost:3000/admin`
2. **Expected Behavior**:
   - Should check Django backend for admin access
   - Should redirect to setup if no admin exists
   - Should show admin panel if user has admin access

### 4.3 Test Role Management

1. **Navigate to**: `http://localhost:3000/admin/roles`
2. **Expected Behavior**:
   - Should fetch roles from Django backend
   - Should display roles with permissions
   - Should allow creating/editing/deleting roles (if permissions allow)

### 4.4 Test User Management

1. **Navigate to**: `http://localhost:3000/admin/users`
2. **Expected Behavior**:
   - Should fetch users from Django backend
   - Should display users with their roles
   - Should allow managing user roles

## Step 5: Browser Developer Tools Testing

### 5.1 Network Tab Monitoring

1. **Open Developer Tools** (F12)
2. **Go to Network tab**
3. **Navigate through admin pages**
4. **Check for API calls to Django**:
   - Look for requests to `localhost:8000/api/`
   - Verify response status codes
   - Check response data format

### 5.2 Console Error Checking

1. **Open Console tab**
2. **Look for any JavaScript errors**
3. **Check for API connection errors**
4. **Verify no CORS issues**

## Step 6: Common Issues and Solutions

### Issue 1: CORS Errors
**Symptoms**: Browser console shows CORS errors
**Solution**: Add CORS configuration to Django settings

```python
# In Django settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

### Issue 2: Connection Refused
**Symptoms**: Network requests fail with connection refused
**Solution**: 
- Verify Django server is running on port 8000
- Check if port 8000 is available
- Verify firewall settings

### Issue 3: 404 Errors
**Symptoms**: API endpoints return 404
**Solution**:
- Check Django URL configuration
- Verify RBAC URLs are included
- Check Django server logs

### Issue 4: Authentication Errors
**Symptoms**: 401/403 errors on API calls
**Solution**:
- Check if user is properly authenticated in Next.js
- Verify Django authentication setup
- Check API key or session authentication

## Step 7: Integration Verification Checklist

### ✅ Django Backend
- [ ] Django server running on port 8000
- [ ] RBAC models migrated
- [ ] RBAC system initialized
- [ ] API endpoints responding
- [ ] CORS configured
- [ ] Authentication working

### ✅ Next.js Frontend
- [ ] Next.js server running on port 3000
- [ ] Environment variables configured
- [ ] Django RBAC client imported
- [ ] Admin components updated
- [ ] API calls working
- [ ] Error handling implemented

### ✅ Integration
- [ ] Admin setup page working
- [ ] Admin access check working
- [ ] Role management working
- [ ] User management working
- [ ] No console errors
- [ ] No network errors
- [ ] Proper error messages displayed

## Step 8: Performance Testing

### 8.1 Load Testing
```bash
# Test multiple concurrent requests
for i in {1..10}; do
  curl http://localhost:8000/api/admin/roles/ &
done
wait
```

### 8.2 Response Time Testing
- Monitor API response times in browser dev tools
- Check for any slow endpoints
- Verify timeout settings are appropriate

## Step 9: Security Testing

### 9.1 Authentication Testing
- Test with invalid credentials
- Test with expired sessions
- Test with missing authentication

### 9.2 Authorization Testing
- Test with different user roles
- Test permission boundaries
- Test admin-only endpoints

## Step 10: Error Handling Testing

### 10.1 Network Errors
- Disconnect Django server
- Test Next.js error handling
- Verify user-friendly error messages

### 10.2 API Errors
- Test with invalid data
- Test with missing required fields
- Test with permission errors

## Troubleshooting Commands

### Django Debug Commands
```bash
# Check Django server status
python manage.py check

# Check RBAC system status
python manage.py shell
>>> from api.rbac_utils import RBACService
>>> RBACService.needs_system_setup()

# Check database migrations
python manage.py showmigrations

# Check Django logs
tail -f logs/django.log
```

### Next.js Debug Commands
```bash
# Check Next.js build
npm run build

# Check for TypeScript errors
npx tsc --noEmit

# Check for linting errors
npm run lint
```

## Success Criteria

The integration is successful when:

1. ✅ **No Console Errors**: Browser console shows no JavaScript errors
2. ✅ **API Calls Working**: Network tab shows successful API calls to Django
3. ✅ **Admin Panel Functional**: All admin features work as expected
4. ✅ **Error Handling**: Proper error messages displayed for failures
5. ✅ **Performance**: Response times are acceptable (< 2 seconds)
6. ✅ **Security**: Authentication and authorization working properly

## Next Steps

After successful integration:

1. **Deploy to Production**: Set up production environment variables
2. **Monitor Performance**: Set up monitoring and logging
3. **User Testing**: Have users test the admin interface
4. **Documentation**: Update user documentation
5. **Backup Strategy**: Implement data backup procedures

This integration provides a robust, scalable RBAC system with a beautiful Next.js admin interface backed by Django's powerful backend capabilities.
