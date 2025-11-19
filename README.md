# SaaS Dashboard Panel - Frontend

A complete frontend application for a SaaS Dashboard Panel with user authentication, API key management, and usage monitoring.

## Features

1. **User Authentication**

   - User Registration
   - Login with session-based authentication
   - Logout functionality
   - Remember Me option

2. **Password Management**

   - Change Password (requires current password)
   - Forgot Password (email-based reset)
   - Reset Password (token-based, two-step flow)

3. **API Key Management**

   - Create new API keys with name and description
   - View all API keys
   - Show/Hide API key toggle
   - Copy API keys to clipboard
   - Delete API keys with confirmation

4. **Usage Monitoring**

   - View total quota, used quota, and remaining quota
   - Visual progress bar with color indicators
   - Usage statistics by API key
   - Usage alerts based on consumption

5. **UI Features**
   - Dark Mode / Light Mode toggle
   - Fully responsive design (mobile, tablet, desktop)
   - Toast notifications for user feedback
   - Form validation (inline and submission)
   - Loading states and spinners

## Project Structure

```
project-root/
│
├── index.html                 # Login page
├── register.html              # Registration page
├── dashboard.html             # Main dashboard
├── api-keys.html              # API keys management
├── usage.html                 # Usage monitoring
├── change-password.html       # Change password page
├── forgot-password.html       # Forgot password page
├── reset-password.html        # Reset password page
│
├── css/
│   └── style.css              # Main stylesheet with dark mode
│
└── js/
    ├── common.js              # Shared functions and utilities
    ├── login.js               # Login page logic
    ├── register.js            # Registration page logic
    ├── dashboard.js           # Dashboard logic
    ├── api-keys.js            # API keys management logic
    ├── usage.js               # Usage monitoring logic
    ├── change-password.js     # Change password logic
    ├── forgot-password.js     # Forgot password logic
    └── reset-password.js      # Reset password logic
```

## Installation

1. **Download all files** and maintain the folder structure as shown above.

2. **Create the folders**:

   ```
   mkdir css js
   ```

3. **Place files in their respective folders**:
   - HTML files in the root directory
   - CSS file in the `css/` folder
   - JavaScript files in the `js/` folder

## Configuration

### API Endpoints Configuration

Open `js/common.js` and update the API base URL and endpoints:

```javascript
// Line 6: Update with your API domain
const API_BASE_URL = "https://your-api-domain.com/api";

// Lines 8-24: Update endpoint paths if needed
const API_ENDPOINTS = {
  // Authentication
  login: "/auth/login",
  register: "/auth/register",
  logout: "/auth/logout",
  // ... etc
};
```

## API Integration Guide

### Expected API Request/Response Formats

#### 1. Login

**Endpoint**: POST `/auth/login`

**Request Body**:

```json
{
  "email": "user@example.com",
  "password": "password123",
  "rememberMe": true
}
```

**Response**:

```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### 2. Register

**Endpoint**: POST `/auth/register`

**Request Body**:

```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Registration successful"
}
```

#### 3. Logout

**Endpoint**: POST `/auth/logout`

**Response**:

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### 4. Forgot Password

**Endpoint**: POST `/auth/forgot-password`

**Request Body**:

```json
{
  "email": "user@example.com"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Password reset link sent to email"
}
```

#### 5. Reset Password

**Endpoint**: POST `/auth/reset-password`

**Request Body**:

```json
{
  "token": "reset-token-from-email",
  "newPassword": "newpassword123"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Password reset successful"
}
```

#### 6. Change Password

**Endpoint**: POST `/auth/change-password`

**Request Body**:

```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

#### 7. Get User Profile

**Endpoint**: GET `/user/profile`

**Response**:

```json
{
  "email": "user@example.com",
  "name": "John Doe"
}
```

#### 8. Create API Key

**Endpoint**: POST `/api-keys/create`

**Request Body**:

```json
{
  "name": "Production API Key",
  "description": "API key for production environment"
}
```

**Response**:

```json
{
  "success": true,
  "message": "API key created",
  "apiKey": {
    "id": "key123",
    "name": "Production API Key",
    "description": "API key for production environment",
    "key": "1234567890abcdef",
    "createdAt": "2025-01-15T10:30:00Z",
    "active": true
  }
}
```

#### 9. Get API Keys

**Endpoint**: GET `/api-keys/list`

**Response**:

```json
{
  "apiKeys": [
    {
      "id": "key123",
      "name": "Production API Key",
      "description": "API key for production",
      "key": "1234567890abcdef",
      "createdAt": "2025-01-15T10:30:00Z",
      "lastUsed": "2025-01-16T14:20:00Z",
      "active": true,
      "callsMade": 1250
    }
  ]
}
```

#### 10. Delete API Key

**Endpoint**: DELETE `/api-keys/delete`

**Request Body**:

```json
{
  "id": "key123"
}
```

**Response**:

```json
{
  "success": true,
  "message": "API key deleted successfully"
}
```

#### 11. Get Usage Statistics

**Endpoint**: GET `/usage/statistics`

**Response**:

```json
{
  "totalQuota": 10000,
  "usedQuota": 3500,
  "apiKeyUsage": [
    {
      "id": "key123",
      "name": "Production API Key",
      "key": "1234567890abcdef",
      "callsMade": 2500,
      "lastUsed": "2025-01-16T14:20:00Z",
      "active": true
    },
    {
      "id": "key456",
      "name": "Development API Key",
      "key": "abcdef1234567890",
      "callsMade": 1000,
      "lastUsed": "2025-01-16T12:10:00Z",
      "active": true
    }
  ]
}
```

## Authentication Flow

The application uses **session-based authentication**:

1. **Login**: User logs in, server creates a session and returns session cookie
2. **API Requests**: All subsequent requests include session cookie (`credentials: 'include'`)
3. **Session Check**: Frontend stores `isLoggedIn` flag in sessionStorage
4. **Logout**: Server destroys session, frontend clears sessionStorage

## Key Functions in common.js

- **`apiRequest(endpoint, method, data)`** - Make API calls
- **`showToast(message, type)`** - Show toast notifications
- **`validateForm(formElement)`** - Validate forms
- **`toggleTheme()`** - Toggle dark/light mode
- **`requireAuth()`** - Check if user is authenticated
- **`logout()`** - Handle logout
- **`loadUserInfo()`** - Load user profile information
- **`copyToClipboard(text)`** - Copy text to clipboard
- **`formatDate(dateString)`** - Format dates for display

## Customization

### Changing Colors

Edit `css/style.css` CSS variables:

```css
:root {
  --primary-color: #0d6efd;
  --secondary-color: #6c757d;
  --success-color: #198754;
  --danger-color: #dc3545;
  --warning-color: #ffc107;
  --info-color: #0dcaf0;
}
```

### Adding New Features

1. Create a new HTML page
2. Add corresponding JavaScript file in `js/` folder
3. Include common.js and your new JS file
4. Add navigation link in the navbar
5. Implement API calls following existing patterns

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Dependencies

All dependencies are loaded from CDN:

- **Bootstrap 5.3.0** - UI framework
- **jQuery 3.6.0** - JavaScript library
- No other dependencies required

## Security Considerations

1. **Session-based Auth**: Uses HTTP-only cookies for session management
2. **CORS**: Ensure backend allows requests from your frontend domain
3. **Input Validation**: Client-side validation implemented, but server-side validation is essential
4. **XSS Prevention**: Using `escapeHtml()` function for user-generated content
5. **API Keys**: 16-character keys with show/hide toggle for security

## Testing

### Manual Testing Checklist

- [ ] Register new user
- [ ] Login with credentials
- [ ] Remember Me functionality
- [ ] Forgot Password flow
- [ ] Reset Password with token
- [ ] Change Password
- [ ] Create API Key
- [ ] View API Keys
- [ ] Show/Hide API Key
- [ ] Copy API Key
- [ ] Delete API Key
- [ ] View Usage Statistics
- [ ] Dark/Light Mode toggle
- [ ] Logout
- [ ] Form validation
- [ ] Toast notifications
- [ ] Responsive design on mobile

## Troubleshooting

### Common Issues

1. **API calls not working**

   - Check `API_BASE_URL` in `common.js`
   - Verify CORS settings on backend
   - Check browser console for errors

2. **Session not persisting**

   - Ensure `credentials: 'include'` is set in API requests
   - Verify backend sends session cookies
   - Check cookie settings (SameSite, Secure, HttpOnly)

3. **Dark mode not working**

   - Check if `localStorage` is available
   - Clear browser cache
   - Verify `style.css` is loaded

4. **Toast notifications not showing**
   - Verify Bootstrap JS is loaded
   - Check browser console for errors
   - Ensure toast container exists in HTML

## License

This is a frontend template. You can use and modify it as needed for your project.

## Support

For issues or questions:

1. Check the troubleshooting section
2. Review API integration guide
3. Verify all files are in correct folders
4. Check browser console for errors

---

**Note**: This is a frontend-only application. You need to implement the backend API endpoints that match the expected request/response formats documented above.
