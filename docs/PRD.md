# HireHub — Product Requirements Document

## 1. Project Overview

- **Project Name:** HireHub
- **Platform:** Android and iOS
- **Project Type:** Full-Stack Mobile Application
- **Development Duration:** 14 Days
- **Primary Objective:** Learning React Native through practical implementation.
- **Secondary Objective:** Building a portfolio-ready recruitment platform.

HireHub is a role-based recruitment platform that connects job seekers with recruiters and simplifies job discovery, application management, and recruitment workflows.

## 2. Problem Statement

Job seekers often struggle to discover relevant opportunities and track their applications. Recruiters need an efficient platform to publish vacancies, review candidates, and manage recruitment processes.

HireHub aims to address these challenges through a unified mobile application.

## 3. User Roles

### Job Seeker

- Register and manage personal profile.
- Upload and manage PDF resumes.
- Discover, search, and filter jobs.
- Save job opportunities.
- Apply for jobs.
- Track application status.
- View interview schedules.

### Recruiter

- Register and create a company profile.
- Submit company details for verification.
- Create, edit, and close job listings.
- View candidate applications.
- Access authorized candidate resumes.
- Shortlist or reject candidates.
- Schedule interviews.

### Admin

- Manage platform users.
- Verify recruiter accounts.
- Moderate job listings.
- Monitor platform activity.
- Review reported content.

Admin accounts cannot be created through public registration.

## 4. Core Functional Requirements

- Secure authentication and session persistence.
- Role-based navigation and authorization.
- Profile and resume management.
- Job listing creation and management.
- Job search, filtering, and pagination.
- Saved jobs functionality.
- Job application submission.
- Duplicate application prevention.
- Application status tracking.
- Real-time application updates.
- Recruiter verification.
- Basic interview scheduling.
- Admin management.

## 5. Non-Functional Requirements

- Responsive mobile interface.
- Cross-platform compatibility.
- Secure database access.
- Private resume storage.
- Proper loading, empty, and error states.
- Maintainable component architecture.
- Efficient data fetching and caching.
- Reliable form validation.
- Consistent user experience.

## 6. Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile development |
| Expo | Development environment |
| TypeScript | Type safety |
| Expo Router | Navigation |
| Supabase | Backend services |
| PostgreSQL | Relational database |
| Zustand | Client state management |
| TanStack Query | Server state management |
| NativeWind | UI styling |
| React Hook Form | Form management |
| Zod | Schema validation |
| Git and GitHub | Version control |
| EAS Build | Application builds |

## 7. MVP Scope

The following features must be completed within the development timeline:

- Authentication and authorization.
- Job seeker and recruiter profiles.
- Resume upload.
- Job discovery and search.
- Saved jobs.
- Recruiter job management.
- Application submission and tracking.
- Application status updates.
- Basic interview scheduling.
- Admin verification and moderation.

## 8. Optional Enhancements

These features will be implemented only if the core functionality is completed within the available time:

- Push notifications.
- Dark mode.
- Offline functionality.
- Deep linking.
- Advanced analytics.
- In-app messaging.
- Advanced interview calendar integration.

## 9. Learning Objectives

- Understand React Native fundamentals.
- Develop reusable mobile UI components.
- Implement file-based and role-based navigation.
- Understand authentication and session management.
- Design relational databases.
- Implement Row Level Security.
- Manage client and server state independently.
- Work with native device APIs.
- Implement real-time data synchronization.
- Learn mobile application testing and deployment.

## 10. Success Criteria

- All three user roles function independently.
- Recruiters can publish and manage jobs.
- Job seekers can discover and apply for jobs.
- Application statuses can be updated and tracked.
- Unauthorized users cannot access protected data.
- The application runs successfully on supported mobile devices.
- Project architecture and learning outcomes are documented.

## 11. Final Deliverables

- Functional HireHub mobile application.
- GitHub source code repository.
- Project documentation.
- Database design and security policies.
- Android preview build.
- Application screenshots and demonstration.
- Development and learning report.