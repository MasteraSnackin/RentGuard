# RentGuard 🏠

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Built on ICP](https://img.shields.io/badge/Built%20on-Internet%20Computer-3B00B9)](https://internetcomputer.org/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)

**RentGuard** is a comprehensive tenant rights protection platform that empowers renters to document housing issues, track landlord communications, access legal resources, and connect with their community for better housing conditions.

## 🌟 Features

### 🔐 Secure Authentication
- **Internet Identity Integration** - Secure, privacy-focused authentication
- User profiles with contact details and jurisdiction information
- Multi-language support (English/Spanish)

### 📸 Issue Documentation & Evidence Management
- Upload photos and videos with automatic timestamps
- Optional geolocation tagging for evidence
- Issue categorization: maintenance, safety, habitability, harassment, lease violations
- Severity level assignment
- Chronological timeline view of all cases
- Verification indicators with timestamps and metadata
- **Offline capability** - Data stored locally until connection restored

### 💬 Communication Tracker
- Log landlord interactions with dates and summaries
- Attach evidence files to communication entries
- Complete communication history tracking

### 📚 Legal Resource Center
- Jurisdiction-based tenant rights guides
- Legal aid contacts and forms
- Pre-written letter templates for complaints and repair demands
- Search functionality by title, jurisdiction, and type

### 👥 Community Dashboard
- Anonymous landlord rating system
- Aggregated community data on landlord responsiveness
- Search and filter landlords by rating
- Community-driven insights

### 🔔 Notifications & Case Management
- Issue progress tracking: reported → acknowledged → in progress → resolved
- In-app notification system for case updates
- Deadline reminders for landlord responses
- Real-time toast and banner notifications

### 🌐 Multilingual Support
- Full UI translation (English/Spanish)
- Language toggle functionality
- Localized content across all pages

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Vite** for build tooling
- Responsive design for mobile and desktop

### Backend
- **Motoko** canister on Internet Computer Protocol (ICP)
- **Internet Identity** for authentication
- Blob storage for media files
- Encrypted user data storage

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [DFX SDK](https://internetcomputer.org/docs/current/developer-docs/setup/install/) (for ICP development)
- [Git](https://git-scm.com/)

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/MasteraSnackin/RentGuard.git
cd RentGuard
```

### 2. Install Dependencies
```bash
# Install frontend dependencies
cd frontend
npm install
```

### 3. Start the Development Server

#### Frontend Development
```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:5173`

#### Backend Development (ICP)
```bash
# Start the local Internet Computer replica
dfx start --background

# Deploy the canisters
dfx deploy
```

## 📁 Project Structure

```
RentGuard/
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Main application pages
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utilities and translations
│   │   ├── camera/          # Camera functionality
│   │   ├── App.tsx          # Main application component
│   │   └── main.tsx         # Application entry point
│   ├── index.html
│   └── tailwind.config.js
├── backend/
│   ├── main.mo              # Main backend canister
│   └── authorization/
│       └── access-control.mo # Access control logic
├── spec.md                  # Project specification
└── README.md
```

## 🎯 Key Components

### Pages
- **Dashboard** - Overview of active cases and deadlines
- **My Cases** - Detailed view of all documented issues
- **Community** - Landlord ratings and community insights
- **Resources** - Legal resources and templates
- **Login** - Internet Identity authentication

### Components
- **DocumentIssueModal** - Issue documentation interface
- **EvidenceCard** - Display evidence with metadata
- **IssueProgressTimeline** - Visual case progress tracker
- **NotificationBanner** - Real-time notifications
- **LanguageToggle** - Switch between languages
- **ProfileSetupModal** - User profile configuration

## 🧪 Testing

```bash
# Run frontend tests
cd frontend
npm test

# Run linting
npm run lint

# Type checking
npm run type-check
```

## 📦 Building for Production

```bash
# Build frontend
cd frontend
npm run build

# Deploy to ICP mainnet
dfx deploy --network ic
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built on the [Internet Computer Protocol](https://internetcomputer.org/)
- Designed to empower tenants and protect housing rights
- Community-driven approach to tenant advocacy

## 📞 Support

For support, please open an issue in the GitHub repository or contact the maintainers.

## 🗺️ Roadmap

- [ ] Mobile app development (iOS/Android)
- [ ] Integration with local housing authorities
- [ ] AI-powered legal document analysis
- [ ] Expanded language support
- [ ] Real-time chat with legal advisors
- [ ] Export case documentation to PDF

---

**Made with ❤️ for tenants everywhere**