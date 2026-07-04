# Employment Fair Backend - API Requirements

## Phase 0: Frontend API Analysis

This document outlines all required APIs identified from frontend requirements analysis.

---

## 1. Authentication APIs

### 1.1 Registration
- `POST /api/v1/auth/register/` - User registration
- `POST /api/v1/auth/verify-email/` - Email verification
- `POST /api/v1/auth/resend-verification/` - Resend verification email

### 1.2 Login/Logout
- `POST /api/v1/auth/login/` - User login (JWT tokens)
- `POST /api/v1/auth/logout/` - User logout (blacklist token)
- `POST /api/v1/auth/refresh/` - Refresh JWT token

### 1.3 Social Authentication
- `GET /api/v1/auth/social/{provider}/` - Social auth redirect
- `GET /api/v1/auth/social/{provider}/callback/` - Social auth callback
- Providers: Google, LinkedIn, Microsoft

### 1.4 Password Management
- `POST /api/v1/auth/password/reset/` - Request password reset
- `POST /api/v1/auth/password/reset/confirm/` - Confirm password reset
- `POST /api/v1/auth/password/change/` - Change password (authenticated)

---

## 2. Events APIs

### 2.1 Event Management
- `GET /api/v1/events/` - List all events
- `GET /api/v1/events/{id}/` - Get event details
- `POST /api/v1/events/` - Create event (admin/organizer)
- `PUT /api/v1/events/{id}/` - Update event
- `DELETE /api/v1/events/{id}/` - Delete event

### 2.2 Event Filtering
- Filter by: status, date_range, location, type
- Search by: name, description

---

## 3. Companies APIs

### 3.1 Company Management
- `GET /api/v1/companies/` - List all companies
- `GET /api/v1/companies/{id}/` - Get company details
- `POST /api/v1/companies/` - Create company profile
- `PUT /api/v1/companies/{id}/` - Update company profile
- `GET /api/v1/companies/me/` - Get current user's company

### 3.2 Company Search & Filtering
- Search by: name, industry, location
- Filter by: industry, size, location

---

## 4. Booths APIs

### 4.1 Booth Management
- `GET /api/v1/booths/` - List all booths
- `GET /api/v1/booths/{id}/` - Get booth details
- `GET /api/v1/booths/{id}/live-status/` - Get live booth status
- `PUT /api/v1/booths/{id}/live-status/` - Update live status

### 4.2 Booth Representatives
- `GET /api/v1/booths/{id}/representatives/` - List booth reps
- `POST /api/v1/booths/{id}/representatives/` - Add representative

---

## 5. Jobs/Positions APIs

### 5.1 Job Management
- `GET /api/v1/jobs/` - List all jobs
- `GET /api/v1/jobs/{id}/` - Get job details
- `POST /api/v1/jobs/` - Create job posting (employer)
- `PUT /api/v1/jobs/{id}/` - Update job posting
- `DELETE /api/v1/jobs/{id}/` - Delete job posting

### 5.2 Job Applications
- `POST /api/v1/jobs/{id}/apply/` - Apply to job
- `GET /api/v1/jobs/{id}/applications/` - List applications (employer)
- `GET /api/v1/applications/` - List user's applications

### 5.3 Job Filtering
- Filter by: location, job_type, experience_level, salary_range, company
- Search by: title, description, skills

---

## 6. Candidates APIs

### 6.1 Candidate Profile
- `GET /api/v1/candidates/me/` - Get current candidate profile
- `PUT /api/v1/candidates/me/` - Update candidate profile
- `GET /api/v1/candidates/{id}/` - Get public candidate profile

### 6.2 Candidate Matches
- `GET /api/v1/candidates/me/matches/` - Get job matches
- `GET /api/v1/candidates/me/applications/` - Get applications

### 6.3 Resume/CV Management
- `POST /api/v1/candidates/me/resume/` - Upload resume
- `GET /api/v1/candidates/me/resume/` - Get resume
- `DELETE /api/v1/candidates/me/resume/` - Delete resume

---

## 7. Sessions/Agenda APIs

### 7.1 Session Management
- `GET /api/v1/sessions/` - List all sessions
- `GET /api/v1/sessions/{id}/` - Get session details
- `POST /api/v1/sessions/` - Create session (organizer)

### 7.2 Session Registration
- `POST /api/v1/sessions/{id}/register/` - Register for session
- `DELETE /api/v1/sessions/{id}/register/` - Cancel registration
- `GET /api/v1/sessions/me/` - Get user's registered sessions

### 7.3 Attendance
- `POST /api/v1/sessions/{id}/attendance/` - Mark attendance
- `GET /api/v1/sessions/{id}/attendees/` - List attendees

---

## 8. Meetings APIs

### 8.1 Meeting Management
- `GET /api/v1/meetings/` - List all meetings
- `GET /api/v1/meetings/{id}/` - Get meeting details
- `POST /api/v1/meetings/` - Book a meeting
- `PUT /api/v1/meetings/{id}/` - Update meeting
- `DELETE /api/v1/meetings/{id}/` - Cancel meeting

### 8.2 Meeting Slots
- `GET /api/v1/meetings/slots/` - Get available slots
- `POST /api/v1/meetings/slots/` - Create available slots

### 8.3 Meeting Status
- `POST /api/v1/meetings/{id}/accept/` - Accept meeting
- `POST /api/v1/meetings/{id}/decline/` - Decline meeting
- `POST /api/v1/meetings/{id}/reschedule/` - Reschedule meeting

---

## 9. Connections APIs

### 9.1 Connection Requests
- `POST /api/v1/connections/request/` - Send connection request
- `POST /api/v1/connections/{id}/accept/` - Accept connection
- `POST /api/v1/connections/{id}/decline/` - Decline connection
- `DELETE /api/v1/connections/{id}/` - Remove connection

### 9.2 Connection List
- `GET /api/v1/connections/` - List user's connections
- `GET /api/v1/connections/pending/` - List pending requests
- `GET /api/v1/connections/sent/` - List sent requests

### 9.3 Messaging
- `GET /api/v1/connections/{id}/messages/` - Get messages
- `POST /api/v1/connections/{id}/messages/` - Send message

---

## 10. Networking APIs

### 10.1 Speed Networking
- `GET /api/v1/networking/speed-sessions/` - List speed networking sessions
- `POST /api/v1/networking/speed-sessions/{id}/join/` - Join session
- `DELETE /api/v1/networking/speed-sessions/{id}/leave/` - Leave session
- `GET /api/v1/networking/speed-sessions/{id}/matches/` - Get matches

### 10.2 Networking Lounge
- `GET /api/v1/networking/lounges/` - List lounges
- `POST /api/v1/networking/lounges/{id}/join/` - Join lounge
- `GET /api/v1/networking/lounges/{id}/participants/` - List participants

---

## 11. Interviews APIs

### 11.1 Interview Management
- `GET /api/v1/interviews/` - List interviews
- `GET /api/v1/interviews/{id}/` - Get interview details
- `POST /api/v1/interviews/` - Schedule interview
- `PUT /api/v1/interviews/{id}/` - Update interview
- `DELETE /api/v1/interviews/{id}/` - Cancel interview

### 11.2 Interview Invites
- `POST /api/v1/interviews/invites/` - Send interview invite
- `POST /api/v1/interviews/invites/{id}/accept/` - Accept invite
- `POST /api/v1/interviews/invites/{id}/decline/` - Decline invite

### 11.3 Interview Outcomes
- `POST /api/v1/interviews/{id}/outcome/` - Record outcome
- `GET /api/v1/interviews/{id}/feedback/` - Get feedback

---

## 12. Offers APIs

### 12.1 Offer Management
- `GET /api/v1/offers/` - List offers
- `GET /api/v1/offers/{id}/` - Get offer details
- `POST /api/v1/offers/` - Create offer (employer)
- `PUT /api/v1/offers/{id}/` - Update offer

### 12.2 Offer Actions
- `POST /api/v1/offers/{id}/accept/` - Accept offer
- `POST /api/v1/offers/{id}/decline/` - Decline offer
- `POST /api/v1/offers/{id}/negotiate/` - Negotiate offer

---

## 13. Notifications APIs

### 13.1 Notification Management
- `GET /api/v1/notifications/` - List notifications
- `POST /api/v1/notifications/{id}/read/` - Mark as read
- `POST /api/v1/notifications/read-all/` - Mark all as read
- `GET /api/v1/notifications/unread-count/` - Get unread count

### 13.2 Notification Preferences
- `GET /api/v1/notifications/preferences/` - Get preferences
- `PUT /api/v1/notifications/preferences/` - Update preferences

---

## 14. Check-in APIs

### 14.1 QR Code Check-in
- `GET /api/v1/checkin/qr-code/` - Get user's QR code
- `POST /api/v1/checkin/scan/` - Scan QR code (staff)
- `POST /api/v1/checkin/manual/` - Manual check-in (staff)

### 14.2 Check-in Status
- `GET /api/v1/checkin/status/` - Get check-in status
- `GET /api/v1/checkin/history/` - Get check-in history

---

## 15. Analytics APIs

### 15.1 Candidate Analytics
- `GET /api/v1/analytics/candidate/dashboard/` - Candidate dashboard
- `GET /api/v1/analytics/candidate/applications/` - Application stats
- `GET /api/v1/analytics/candidate/profile-views/` - Profile view stats

### 15.2 Employer Analytics
- `GET /api/v1/analytics/employer/dashboard/` - Employer dashboard
- `GET /api/v1/analytics/employer/booth-visits/` - Booth visit stats
- `GET /api/v1/analytics/employer/applications/` - Application stats
- `GET /api/v1/analytics/employer/job-views/` - Job view stats

### 15.3 Admin Analytics
- `GET /api/v1/analytics/admin/overview/` - Platform overview
- `GET /api/v1/analytics/admin/events/` - Event analytics
- `GET /api/v1/analytics/admin/users/` - User statistics
- `GET /api/v1/analytics/admin/revenue/` - Revenue analytics

---

## 16. AI Features APIs

### 16.1 Job Matching
- `GET /api/v1/ai/matching/jobs/` - Get job recommendations
- `GET /api/v1/ai/matching/candidates/` - Get candidate recommendations
- `POST /api/v1/ai/matching/calculate/` - Calculate match score

### 16.2 Recommendations
- `GET /api/v1/ai/recommendations/sessions/` - Session recommendations
- `GET /api/v1/ai/recommendations/connections/` - Connection suggestions
- `GET /api/v1/ai/recommendations/skills/` - Skill improvement suggestions

### 16.3 AI Chat Assistant
- `POST /api/v1/ai/chat/` - Send message to AI assistant
- `GET /api/v1/ai/chat/history/` - Get chat history

---

## API Versioning

All APIs will be versioned using URL path versioning: `/api/v1/`

---

## Authentication

- JWT-based authentication using `djangorestframework-simplejwt`
- Access token expiry: 15 minutes
- Refresh token expiry: 7 days
- Token blacklisting enabled for logout

---

## Rate Limiting

- Anonymous users: 100 requests/hour
- Authenticated users: 1000 requests/hour
- Premium users: 5000 requests/hour

---

## Response Format

All API responses follow this standard format:

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful",
  "errors": null
}
```

Error responses:
```json
{
  "success": false,
  "data": null,
  "message": "Validation error",
  "errors": {
    "field": ["error message"]
  }
}