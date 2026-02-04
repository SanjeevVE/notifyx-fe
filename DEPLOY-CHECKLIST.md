# Quick Deployment Checklist for Hostinger

Use this checklist when deploying to Hostinger static hosting.

## Pre-Deployment

- [ ] All code changes committed (optional)
- [ ] Dependencies up to date (`npm install`)
- [ ] Mock data is configured (`USE_MOCK_DATA = true` in `lib/mockData.ts`)

## Build Process

- [ ] Run `npm run build`
- [ ] Build completes successfully
- [ ] `out/` directory is created
- [ ] Verify `.htaccess` exists in `out/` directory

## Upload to Hostinger

### Via File Manager:
- [ ] Login to Hostinger Control Panel
- [ ] Navigate to File Manager
- [ ] Go to `public_html/` (or your domain directory)
- [ ] **Backup existing files** (if any)
- [ ] Delete old files from `public_html/`
- [ ] Compress `out/` folder contents to ZIP
- [ ] Upload ZIP file to `public_html/`
- [ ] Extract ZIP in File Manager
- [ ] Verify `.htaccess` is in root (enable "Show Hidden Files" if needed)

### Via FTP:
- [ ] Connect to Hostinger via FTP client
- [ ] Navigate to `public_html/`
- [ ] **Backup existing files** (if any)
- [ ] Delete old files from `public_html/`
- [ ] Upload all contents from `out/` directory
- [ ] Verify all files uploaded successfully
- [ ] Confirm `.htaccess` is present

## Post-Deployment Testing

- [ ] Visit homepage: `https://yourdomain.com`
- [ ] Test login page: `https://yourdomain.com/login/`
- [ ] Login with any credentials (mock mode)
- [ ] Navigate to dashboard
- [ ] Check campaigns list
- [ ] View a campaign detail page
- [ ] Check contacts page
- [ ] View analytics page
- [ ] Check settings page
- [ ] Test direct URL access (refresh a subpage)
- [ ] Verify all styles load correctly
- [ ] Check browser console for errors
- [ ] Test on mobile device/responsive view

## Verification Checklist

### Routes to Test:
- [ ] `/` (home/redirect)
- [ ] `/login/`
- [ ] `/signup/`
- [ ] `/dashboard/`
- [ ] `/dashboard/campaigns/`
- [ ] `/dashboard/campaigns/1/` (any campaign ID 1-6)
- [ ] `/dashboard/campaigns/new/`
- [ ] `/dashboard/contacts/`
- [ ] `/dashboard/analytics/`
- [ ] `/dashboard/settings/`

### Functionality to Test:
- [ ] Login form works
- [ ] Signup form works
- [ ] Logout button works
- [ ] Sidebar navigation works
- [ ] Campaign list displays
- [ ] Campaign details show correctly
- [ ] Contacts list displays
- [ ] Analytics charts render
- [ ] Settings tabs work
- [ ] Mock data appears everywhere

## Common Issues & Solutions

### Issue: 404 errors on page refresh
**Fix:** Verify `.htaccess` is in root directory

### Issue: Styles not loading
**Fix:** Check `_next/` folder uploaded completely

### Issue: Blank white page
**Fix:** Check browser console, verify JavaScript files uploaded

### Issue: Internal Server Error (500)
**Fix:** Simplify `.htaccess`, contact Hostinger support

## File Counts Reference

After upload, your `public_html/` should contain:
- `index.html` - Homepage
- `.htaccess` - URL rewriting
- `_next/` - JavaScript and assets (~100+ files)
- `dashboard/` - Dashboard pages
- `login/` - Login page
- `signup/` - Signup page
- `404/` - Error page
- `404.html` - Error page HTML

## Success Indicators

✅ Homepage loads and redirects to login
✅ Login accepts any email/password
✅ Dashboard displays mock campaigns
✅ All pages accessible via direct URL
✅ Browser console has no errors
✅ Styles and images load properly

## Need Help?

- **Build errors:** Check [README.md](README.md)
- **Deployment issues:** See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Hostinger issues:** Contact Hostinger support
- **Application bugs:** Check browser console

---

**Estimated Time:** 15-30 minutes for first deployment, 5-10 minutes for updates

**Last Updated:** 2026-01-11
