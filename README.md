# Content Broadcasting System

A comprehensive educational content management system built with Next.js, React, and Tailwind CSS. This system enables teachers to upload subject-based content, principals to approve/reject content, and students to view live broadcasts.

## 🚀 Features

### Authentication & Role Management
- **Role-based access control** (Teacher, Principal)
- **Secure authentication** with JWT tokens
- **Protected routes** with automatic redirects

### Teacher Features
- **Dashboard** with content statistics
- **Content upload** with file validation and preview
- **My Content** page with status tracking
- **Scheduling** with start/end times and rotation duration

### Principal Features
- **Dashboard** with overview statistics
- **Pending approvals** with approve/reject functionality
- **All content** viewing with filters and search
- **Rejection reasons** with modal interface

### Public Features
- **Live content viewing** at `/live/:teacherId`
- **Auto-refresh** every 30 seconds
- **Responsive design** for all devices

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui components
- **Forms**: React Hook Form + Zod validation
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Language**: JavaScript (ES6+)

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── login/             # Authentication page
│   ├── teacher/           # Teacher-specific pages
│   │   ├── dashboard/
│   │   ├── upload/
│   │   └── my-content/
│   ├── principal/         # Principal-specific pages
│   │   ├── dashboard/
│   │   ├── pending/
│   │   └── all-content/
│   ├── live/              # Public live content
│   │   └── [teacherId]/
│   ├── layout.tsx         # Root layout with AuthProvider
│   └── page.tsx           # Home page with redirects
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   └── ProtectedRoute.jsx # Route protection wrapper
├── context/              # React contexts
│   └── AuthContext.jsx   # Authentication state management
├── services/             # API service layer
│   ├── auth.service.js   # Authentication API calls
│   ├── content.service.js # Content management API calls
│   └── approval.service.js # Approval workflow API calls
├── utils/                # Utility functions
│   └── validation.js     # Zod schemas and validation utilities
└── lib/                  # Library utilities
    └── utils.ts          # Tailwind utility functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd content-broadcasting-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Configure your API URL in `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Demo Credentials

For testing purposes, use these credentials:

**Teacher Account:**
- Email: `teacher@school.com`
- Password: `password`

**Principal Account:**
- Email: `principal@school.com`
- Password: `password`

## 📱 Usage Guide

### Teacher Workflow
1. **Login** with teacher credentials
2. **Upload Content**: Navigate to "Upload Content" from dashboard
3. **Fill Details**: Add title, subject, description, file, and schedule
4. **Track Status**: View content status in "My Content" page
5. **Monitor**: See pending, approved, and rejected content

### Principal Workflow
1. **Login** with principal credentials
2. **Review Pending**: Check "Pending Approvals" for new content
3. **Approve/Reject**: Review content and take action
4. **View All**: Browse all content with filters and search
5. **Monitor Statistics**: Track approval rates and content metrics

### Public Access
1. **Visit Live Page**: Go to `/live/[teacherId]`
2. **View Active Content**: See currently broadcasting content
3. **Auto-Refresh**: Content updates automatically every 30 seconds

## 🎯 Key Features Explained

### Service Layer Architecture
- **Separation of Concerns**: All API calls are centralized in service files
- **Error Handling**: Consistent error handling across all API calls
- **Token Management**: Automatic token attachment and refresh
- **Replaceable**: Easy to swap with different backend implementations

### Form Validation
- **Zod Schemas**: Type-safe validation with detailed error messages
- **React Hook Form**: Performant form handling with minimal re-renders
- **File Validation**: Client-side validation for file types and sizes
- **Real-time Feedback**: Immediate validation feedback to users

### State Management
- **Context API**: Global authentication state
- **Local State**: Component-specific state with useState
- **Optimistic Updates**: Immediate UI updates for better UX
- **Loading States**: Consistent loading indicators throughout

### Performance Optimizations
- **Memoization**: useMemo for expensive computations
- **Lazy Loading**: Components load as needed
- **Image Optimization**: Efficient image handling
- **Minimal Re-renders**: Optimized React patterns

## 🔧 Configuration

### API Configuration
Update the API base URL in your environment variables:
```bash
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
```

### File Upload Limits
- **Max File Size**: 10MB
- **Allowed Formats**: JPG, PNG, GIF
- **Validation**: Client and server-side validation

### Auto-refresh Settings
- **Live Page**: Refreshes every 30 seconds
- **Configurable**: Easy to modify refresh intervals

## 🚀 Deployment

### Vercel (Recommended)
1. **Connect Repository**: Link your GitHub repository to Vercel
2. **Configure Environment**: Add environment variables in Vercel dashboard
3. **Deploy**: Automatic deployment on push to main branch

### Other Platforms
```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

## 📝 Assumptions & Limitations

### Assumptions
- Backend API follows RESTful conventions
- JWT tokens are used for authentication
- File uploads are handled via multipart/form-data
- Teacher and principal roles are predefined

### Limitations
- No real-time WebSocket implementation (uses polling)
- No offline functionality
- Limited to image file uploads
- Single-tenant architecture

## 🔮 Future Enhancements

- **Real-time Updates**: WebSocket integration for live updates
- **Video Support**: Extend beyond images to video content
- **Multi-tenant**: Support for multiple schools/institutions
- **Analytics**: Advanced content engagement analytics
- **Mobile App**: React Native mobile applications
- **Notifications**: Email/Push notifications for status updates

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Review the `frontend-notes.txt` file for technical details
- Check the demo credentials for testing
