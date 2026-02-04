# Deployment Guide for Hostinger Static Hosting

This guide explains how to deploy the NotifyX Frontend application to Hostinger as static files with mock data.

## Prerequisites

- Node.js 18.x or higher installed
- npm or yarn package manager
- Hostinger hosting account with file manager or FTP access

## Project Configuration

The application is already configured for static export with the following settings:

### Next.js Configuration ([next.config.js](next.config.js))
```javascript
{
  output: 'export',           // Enable static HTML export
  trailingSlash: true,        // Add trailing slashes to URLs
  images: {
    unoptimized: true,        // Disable image optimization for static hosting
  }
}
```

### Mock Data Configuration ([lib/mockData.ts](lib/mockData.ts))
```javascript
export const USE_MOCK_DATA = true  // Forces all API calls to use mock data
```

This ensures the application works without a backend server.

## Building for Production

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Build the Static Site
```bash
npm run build
```

This will:
- Compile TypeScript to JavaScript
- Bundle and optimize all assets
- Generate static HTML files for all routes
- Create an `out/` directory with all static files

### Build Output
After building, you'll have an `out/` directory containing:
```
out/
├── index.html                 # Home page
├── login/
│   └── index.html            # Login page
├── signup/
│   └── index.html            # Signup page
├── dashboard/
│   ├── index.html            # Dashboard home
│   ├── campaigns/
│   │   ├── index.html        # Campaigns list
│   │   ├── new/
│   │   │   └── index.html    # Create campaign
│   │   ├── 1/
│   │   │   └── index.html    # Campaign #1 details
│   │   ├── 2/
│   │   │   └── index.html    # Campaign #2 details
│   │   └── ... (all mock campaign IDs)
│   ├── contacts/
│   │   └── index.html        # Contacts page
│   ├── analytics/
│   │   └── index.html        # Analytics page
│   └── settings/
│       └── index.html        # Settings page
├── _next/
│   ├── static/               # JavaScript bundles
│   └── ...
├── .htaccess                 # Apache configuration (auto-copied)
└── ... (other static assets)
```

## Deployment to Hostinger

### Method 1: Using File Manager (Recommended for beginners)

1. **Login to Hostinger**
   - Go to Hostinger control panel
   - Navigate to File Manager

2. **Prepare Upload Directory**
   - Navigate to `public_html/` (or your domain's root directory)
   - Delete any existing files if starting fresh
   - Make sure the directory is empty or backed up

3. **Upload Files**
   - Compress the `out/` folder contents into a ZIP file
   - Upload the ZIP file to `public_html/`
   - Extract the ZIP file in the control panel
   - Ensure `.htaccess` file is present in the root

4. **Verify .htaccess**
   - Make sure `.htaccess` is in the root directory
   - If hidden files aren't visible, enable "Show Hidden Files" in File Manager settings

### Method 2: Using FTP Client (FileZilla, WinSCP, etc.)

1. **Get FTP Credentials**
   - From Hostinger control panel, go to FTP Accounts
   - Note down: hostname, username, password, port (usually 21)

2. **Connect via FTP**
   - Open your FTP client
   - Enter the FTP credentials
   - Connect to the server

3. **Upload Files**
   - Navigate to `public_html/` on the remote server
   - Select all files from the `out/` directory on your local machine
   - Upload all files (this may take several minutes)
   - Ensure `.htaccess` is included in the upload

4. **Set Permissions** (if needed)
   - Ensure directories have `755` permissions
   - Ensure files have `644` permissions

### Method 3: Using Git Deployment (Advanced)

If your Hostinger plan supports Git:

1. **Initialize Git in out/ directory**
   ```bash
   cd out
   git init
   git add .
   git commit -m "Deploy static site"
   ```

2. **Push to Hostinger Git**
   ```bash
   git remote add hostinger <your-hostinger-git-url>
   git push hostinger main
   ```

## Post-Deployment Verification

### 1. Test Basic Access
- Visit your domain: `https://yourdomain.com`
- You should see the homepage that redirects to login

### 2. Test All Routes
- Login page: `https://yourdomain.com/login/`
- Signup page: `https://yourdomain.com/signup/`
- Dashboard: `https://yourdomain.com/dashboard/`
- Campaigns: `https://yourdomain.com/dashboard/campaigns/`
- Campaign detail: `https://yourdomain.com/dashboard/campaigns/1/`
- Contacts: `https://yourdomain.com/dashboard/contacts/`
- Analytics: `https://yourdomain.com/dashboard/analytics/`
- Settings: `https://yourdomain.com/dashboard/settings/`

### 3. Test Functionality
- Try logging in (any email/password will work with mock data)
- Navigate through different pages
- Check that mock data displays correctly
- Verify images and styles load properly

## Troubleshooting

### Issue: 404 Errors on Page Refresh
**Solution**: Ensure `.htaccess` file is present and mod_rewrite is enabled on your server.

### Issue: Styles Not Loading
**Solution**:
- Check browser console for 404 errors
- Verify all files in `_next/static/` were uploaded
- Clear browser cache

### Issue: "Internal Server Error" (500)
**Solution**:
- Check `.htaccess` syntax
- Some shared hosting may not support all directives
- Try a minimal `.htaccess`:
  ```apache
  <IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
  </IfModule>
  ```

### Issue: Mixed Content Warnings (HTTP/HTTPS)
**Solution**: Ensure your site is accessed via HTTPS and all assets use relative paths.

### Issue: Blank Page After Deployment
**Solution**:
- Check browser console for JavaScript errors
- Verify all JavaScript bundles uploaded correctly
- Try clearing browser cache and hard refresh (Ctrl+F5)

## Environment Variables

The application uses mock data by default. No environment variables are required for static hosting.

If you later want to connect to a real backend:
1. Update `USE_MOCK_DATA` to `false` in [lib/mockData.ts](lib/mockData.ts)
2. Set `NEXT_PUBLIC_API_URL` environment variable before building
3. Rebuild and redeploy

## Updating the Site

To update your deployed site:

1. **Make changes** to your local code
2. **Rebuild** the site:
   ```bash
   npm run build
   ```
3. **Re-upload** the `out/` directory contents to your server
4. **Clear cache** if necessary

## Performance Optimization

The deployment includes:
- ✅ Compressed JavaScript bundles
- ✅ Optimized CSS
- ✅ Gzip compression (.htaccess)
- ✅ Browser caching headers
- ✅ Security headers

## Mock Data Details

The application includes comprehensive mock data:
- **6 campaigns** with different statuses (completed, sending, scheduled, draft, failed, paused)
- **6 email messages** with various states
- **5 contacts** with different statuses
- **4 contact lists**
- **Complete analytics** data with charts
- **Organization settings**, team members, and API keys

All mock data is defined in [lib/mockData.ts](lib/mockData.ts) and can be customized before building.

## File Structure Reference

```
notifyx-frontend/
├── app/                      # Next.js pages (App Router)
├── components/               # React components
├── lib/
│   ├── api.ts               # API client with mock data support
│   ├── mockData.ts          # Mock data configuration
│   └── store.ts             # Zustand state management
├── public/
│   └── .htaccess            # Apache configuration for Hostinger
├── next.config.js           # Next.js configuration (static export)
├── package.json             # Dependencies and scripts
└── out/                     # Generated static files (after build)
```

## Support

For issues with:
- **Build process**: Check Node.js version and npm logs
- **Hostinger hosting**: Contact Hostinger support
- **Application bugs**: Check browser console for errors

## Security Notes

- The `.htaccess` file includes security headers
- Mock authentication works for demo purposes only
- For production use, implement proper backend authentication
- All sensitive data should be handled server-side

## Next Steps

After successful deployment:
1. Share the URL with stakeholders for testing
2. Gather feedback on functionality
3. Plan backend integration when ready
4. Consider custom domain if using subdomain

---

**Congratulations!** Your NotifyX Frontend is now live on Hostinger! 🎉
