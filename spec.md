# RentGuard - Tenant Rights Protection Platform

## Overview
RentGuard is a tenant rights protection platform that helps tenants document housing issues, track communications with landlords, access legal resources, and connect with their community for better housing conditions.

## Core Features

### User Authentication & Profile
- Internet Identity integration for secure login
- User profile with name, contact details, and location/jurisdiction
- Language preference setting (English/Spanish)
- Profile data stored in backend

### Issue Documentation & Evidence Management
- Upload photos and videos of housing issues with automatic timestamps
- Optional geolocation tagging for uploads (with user permission)
- Issue categorization: maintenance, safety, habitability, harassment, lease violation
- Severity level assignment for each issue
- Chronological timeline view of all documented cases
- Verification indicators for uploaded evidence showing timestamps, location metadata, and verified badge
- Visual progress timeline displaying status stages: reported → acknowledged → in progress → resolved
- Offline capability - data stored locally until internet connection is restored
- All issue data and media files stored in backend

### Communication Tracker
- Manual logging of landlord interactions with date, summary, and status
- Ability to attach evidence files to communication entries
- Communication history stored in backend

### Legal Resource Center
- Jurisdiction-based legal resources (tenant rights guides, legal aid contacts, forms)
- Pre-written letter templates for complaints and repair demands
- Search functionality by title, jurisdiction, and type
- Resources stored in backend, filtered by user's jurisdiction

### Community Dashboard
- Anonymous landlord rating system with manual submission
- Aggregated community data showing landlord responsiveness and tenant satisfaction
- Search landlord by name and filter by average rating
- Community ratings and data stored in backend

### Notifications & Case Management
- Issue progress tracking: reported → acknowledged → in progress → resolved
- In-app notification system for case updates, new messages, and upcoming statutory deadlines
- Toast and banner notifications for real-time updates
- Deadline reminders for landlord responses and repair follow-ups
- Case status and timeline data stored in backend
- Notification preferences and history stored in backend

### Multilingual Support
- Full UI translation support for English and Spanish
- Language toggle functionality
- Localized content for Dashboard, MyCases, Community, and Resources pages
- User language preference stored in backend

## User Interface
- Clean, professional design with blue and green color scheme
- Three main navigation tabs: My Cases, Community, Resources
- Home dashboard displaying active cases, upcoming deadlines, and community updates
- Floating camera button for quick issue documentation
- Search bars and filtering options in Legal Resources and Community pages
- Visual progress timelines for issue tracking
- In-app notification system with toast and banner components
- Language toggle switch in navigation
- Accessible design with screen reader support and clear iconography
- Responsive design for mobile and desktop accommodating new elements

## Data Storage
- Backend stores: user profiles, issue documentation, communication logs, legal resources, community ratings, case timelines, notification preferences, language settings
- Media files (photos/videos) stored using blob storage
- User data encrypted for security
- Offline data synchronized when connection is restored

## Technical Architecture
- Frontend: React with TypeScript and Tailwind CSS
- Backend: Motoko canister on Internet Computer
- Authentication: Internet Identity
- Storage: ICP canister for metadata, blob storage for media files
- Multilingual support with English and Spanish translations

## Testing Requirements
- Verify Internet Identity authentication and profile setup completion
- Test issue creation, categorization, status updates, and evidence upload functionality
- Validate community landlord rating submission and retrieval
- Confirm legal resources search and filtering with multilingual content support
- Test notification display for issue and rating updates
- Ensure error-free page transitions, modals, and data fetches
- Verify responsive UI rendering on desktop and mobile layouts
- Default application language: English
