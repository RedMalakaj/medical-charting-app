# Admin Panel User Guide

## Overview

The Admin Panel provides comprehensive oversight and management capabilities for the Medical Charting System. Administrators can review all patient charts, manage users, and monitor system activity through audit logs.

## Accessing the Admin Panel

### Login as Admin

1. Navigate to `http://localhost:3000`
2. Login with admin credentials:
   - **Email**: admin@example.com
   - **Password**: AdminPassword123!
3. You will be automatically redirected to the Admin Dashboard at `/admin`

Alternatively, you can directly access: `http://localhost:3000/admin`

## Admin Dashboard Features

### 1. Dashboard Overview

The main dashboard provides at-a-glance statistics:

- **Total Users**: Number of registered users in the system
- **Charts Completed**: Number of finalized patient charts
- **Tokens Generated**: Total patient identification tokens created
- **Audit Events**: Count of all logged system activities

**Recent Activity** section shows the last 10 system events for quick monitoring.

### 2. Patient Charts Management

Access: Click "Patient Charts" in the sidebar

#### Features:
- **View All Charts**: Complete list of all patient documentation
- **Search**: Find charts by patient name, MRN, or token ID
- **Chart Details**: Click "View Details" to see full SOAP documentation

#### Chart Information Displayed:
- Patient Name
- Medical Record Number (MRN)
- Visit Date
- Completion Date/Time
- Provider who completed the chart

#### Viewing Chart Details:
1. Click "View Details" button on any chart
2. Modal window opens with complete SOAP documentation:
   - Patient Information
   - Subjective (S) - Chief complaint, HPI, medical history
   - Objective (O) - Vital signs, physical exam
   - Assessment (A) - Diagnoses and clinical assessment
   - Plan (P) - Treatment plan, prescriptions, follow-up
3. Print button available for hard copy
4. All provider information and timestamps included

### 3. User Management

Access: Click "Users" in the sidebar

#### Features:
- **View All Users**: Complete user directory
- **Search**: Filter by name or email address
- **User Details**: Name, email, NPI number, role, creation date

#### User Roles:
- **Admin** (red badge): Full system access, can view all records
- **Provider** (blue badge): Can create and save patient charts

#### Information Displayed:
- Full Name
- Email Address
- NPI Number
- Role (Admin/Provider)
- Account Creation Date

### 4. Audit Logs

Access: Click "Audit Logs" in the sidebar

#### Features:
- **Complete Audit Trail**: HIPAA-compliant logging of all system activities
- **Action Filter**: Filter by specific event types
- **User Search**: Find actions by specific user ID
- **Pagination**: Navigate through logs (50 entries per page)
- **Real-time Refresh**: Update logs with latest activity

#### Logged Events:
- `LOGIN_SUCCESS` - Successful user login
- `LOGIN_FAILED` - Failed login attempts
- `LOGOUT` - User logout
- `TOKEN_GENERATED` - Patient token creation
- `TOKEN_VALIDATED` - Token validation for chart creation
- `CHART_SAVED` - Patient chart completion
- `ADMIN_VIEWED_CHARTS_LIST` - Admin accessed charts list
- `ADMIN_VIEWED_CHART` - Admin viewed specific chart
- `ADMIN_VIEWED_AUDIT_LOGS` - Admin accessed audit logs
- `ADMIN_VIEWED_USERS_LIST` - Admin accessed user list
- `ADMIN_CREATED_USER` - Admin created new user account
- `UNAUTHORIZED_ACCESS_ATTEMPT` - Failed permission check

#### Audit Log Details:
- **Timestamp**: Exact date and time of event
- **User ID**: Identifier of user who performed action
- **Action**: Type of event
- **IP Address**: Source IP address
- **Details**: JSON object with additional context

### 5. Filtering and Searching

#### Chart Search:
- Type in the search box to filter by:
  - Patient name
  - Medical record number (MRN)
  - Token ID
- Results update in real-time as you type

#### User Search:
- Filter by:
  - User name
  - Email address
- Case-insensitive search

#### Audit Log Filters:
- **Action Filter**: Dropdown to select specific event types
- **User ID Search**: Enter user ID to see all their actions
- **Refresh Button**: Reload logs with current filters
- **Pagination**: Navigate between pages of results

## Security Features

### Role-Based Access Control (RBAC)

- Only users with `admin` role can access the admin panel
- Regular providers attempting to access `/admin` are denied
- All unauthorized access attempts are logged

### Audit Trail

Every admin action is logged:
- Viewing chart lists
- Opening individual charts
- Accessing user lists
- Creating new users
- Viewing audit logs
- Viewing statistics

### Session Security

- 30-minute inactivity timeout (same as providers)
- Secure session cookies
- Automatic logout on session expiration

### Data Privacy

- Admin panel complies with HIPAA minimum necessary rule
- All PHI access is logged for compliance
- No PHI displayed in URLs or logs (token-based identification)

## Common Admin Tasks

### Creating a New User

1. Click "Users" in sidebar
2. Click "Add New User" button
3. Fill in the form:
   - **Full Name**: Provider's full name (e.g., Dr. Jane Smith)
   - **Email Address**: Will be used as username
   - **NPI Number**: 10-digit National Provider Identifier
   - **Role**: Select "Provider" or "Administrator"
   - **Password**: Minimum 12 characters with complexity requirements
   - **Confirm Password**: Must match password
4. Click "Create User"
5. Success message displays the credentials
6. User appears in user list immediately
7. New user can now login with provided credentials

**Password Requirements:**
- Minimum 12 characters
- Must contain uppercase letter
- Must contain lowercase letter
- Must contain number
- Must contain special character (!@#$%^&*(),.?":{}|<>)

**NPI Validation:**
- Must be exactly 10 digits
- Numbers only

*Note: User creation is logged in audit trail*

### Reviewing a Patient Chart

1. Click "Patient Charts" in sidebar
2. Search for patient by name or MRN
3. Click "View Details"
4. Review complete SOAP documentation
5. Print if needed for review
6. Close modal when done

*Note: This action is logged in audit trail*

### Investigating Login Issues

1. Click "Audit Logs"
2. Select "Login Failed" from action filter
3. Review failed attempts
4. Check IP addresses for suspicious activity
5. Cross-reference with user list if needed

### Monitoring System Activity

1. Go to Dashboard
2. Review "Recent Activity" section
3. For detailed analysis, go to "Audit Logs"
4. Filter by time period or action type
5. Export important events for compliance records

### Verifying Chart Completion

1. Go to "Patient Charts"
2. Search by patient name or date
3. Verify completion timestamp
4. Check provider who completed chart
5. Review chart details if needed

## Compliance and Best Practices

### HIPAA Compliance

1. **Minimum Necessary**: Only access charts when required for oversight
2. **Audit Logs**: Review audit logs regularly for suspicious activity
3. **Access Documentation**: All chart access is automatically logged
4. **Session Security**: Always logout when finished

### Best Practices

1. **Regular Monitoring**: Check dashboard daily for anomalies
2. **Audit Review**: Weekly review of audit logs
3. **User Management**: Verify user roles are appropriate
4. **Access Control**: Ensure only authorized personnel have admin access
5. **Incident Response**: Investigate any unauthorized access attempts immediately

### Reporting

For compliance reporting:
1. Use Audit Logs to generate activity reports
2. Filter by date range and action type
3. Export relevant logs for documentation
4. Maintain records per HIPAA requirements (6+ years)

## Troubleshooting

### Cannot Access Admin Panel

**Issue**: Redirected to main page

**Solutions**:
- Verify you're logged in with admin account (admin@example.com)
- Check that your account has `admin` role
- Clear browser cache and cookies
- Try logging out and back in

### Charts Not Showing

**Issue**: No charts displayed

**Possible Causes**:
- No charts have been completed yet
- Search filter is too restrictive
- Data loading error

**Solutions**:
- Clear search box
- Refresh the page
- Check browser console for errors

### Audit Logs Empty

**Issue**: No logs showing

**Possible Causes**:
- Filters are too restrictive
- No activity has occurred
- Page offset too high

**Solutions**:
- Clear all filters
- Click "Refresh" button
- Go to page 1

## Keyboard Shortcuts

- **Tab**: Navigate between sections
- **Enter**: Submit searches
- **Esc**: Close modals
- **Ctrl+P**: Print chart (when viewing details)

## Support

For technical support or questions about the admin panel:
1. Check the TROUBLESHOOTING.md file
2. Review audit logs for error details
3. Check browser console for errors
4. Contact system administrator

## Important Notes

### Production Deployment

This is a demonstration system. For production use:

1. Implement proper database storage (not in-memory)
2. Enable HTTPS/TLS encryption
3. Add multi-factor authentication for admin accounts
4. Implement comprehensive backup systems
5. Set up persistent audit log storage with 6+ year retention
6. Conduct security audit and penetration testing
7. Implement automated alert systems for suspicious activity

### Data Retention

Current implementation:
- All data stored in memory (lost on restart)
- Audit logs stored in memory

Production requirements:
- Persistent database storage
- Encrypted backups
- 6+ year audit log retention per HIPAA
- Disaster recovery plan

### Security Recommendations

1. Change default admin password immediately
2. Use complex passwords (12+ characters)
3. Enable MFA when available
4. Review access logs regularly
5. Limit admin accounts to necessary personnel only
6. Never share admin credentials
7. Use secure connection (HTTPS) in production

---

**Last Updated**: 2025-10-20
**Version**: 1.0
**Document Classification**: Internal Use Only
