# 🚀 manuelstack projectGen - Manual Stack Project Generator

<div align="center">
  <img src="public/favicon.svg" alt="manuelstack projectGen Logo" width="120" height="120">
  <h3>Generate Full-Stack Starter Projects with Manual Stack</h3>
  <p>Describe your project idea and get complete codebases with frontend, backend, and database schemas built by manual stack.</p>

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178C6?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-2.87.0-3ECF8E?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-38B2AC?style=flat-square&logo=tailwind-css)
![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?style=flat-square&logo=vite)

</div>

## ✨ Features

- **🔧 Manual Stack Generation**: Describe your project and get complete starter code built by manual stack
- **🎨 Modern UI**: Beautiful interface built with React, TypeScript, and Tailwind CSS
- **🔐 Authentication**: Secure user authentication with Supabase
- **📁 Project Management**: Dashboard to manage your generated projects
- **💾 File Storage**: Automatic ZIP file generation and download
- **🎯 Multiple Tech Stacks**: Support for React, Vue, Next.js, and more
- **📱 Responsive Design**: Works perfectly on desktop and mobile
- **⚡ Fast & Efficient**: Built with Vite for lightning-fast development

## 🛠️ Tech Stack

### Frontend

- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe JavaScript for better development experience
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful and accessible UI components
- **React Router** - Client-side routing
- **React Query** - Powerful data synchronization for React

### Backend & Database

- **Supabase** - Open source Firebase alternative
  - PostgreSQL database
  - Real-time subscriptions
  - File storage
  - Authentication
  - Edge Functions (serverless)

### Manual Stack Integration

- **Manual Code Generation** - Hand-crafted project templates
- **Best Practices** - Production-ready code with proper error handling
- **Modular Architecture** - Clean, maintainable code structure

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Supabase account and project

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd project-genie-main
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
   ```

4. **Supabase Setup**

   - Create a new Supabase project
   - Run the migrations in `supabase/migrations/`
   - Deploy the edge function: `supabase functions deploy generate-project`

5. **Start the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:8081`

## 📖 Usage

### For Users

1. **Sign Up/Login**: Create an account or sign in with existing credentials
2. **Generate Project**:
   - Click "Generate Project" from the dashboard
   - Fill in project details:
     - Project title
     - Detailed description
     - Tech stack selection
     - Additional requirements (optional)
   - Click "Generate Project"
3. **Download**: Once generation is complete, download your project ZIP file
4. **Manage Projects**: View all your generated projects in the dashboard

### For Developers

#### Project Structure

```
project-genie-main/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ui/            # shadcn/ui components
│   │   └── ...
│   ├── contexts/          # React contexts (Auth, etc.)
│   ├── hooks/             # Custom React hooks
│   ├── integrations/      # External service integrations
│   ├── lib/               # Utility functions
│   ├── pages/             # Page components
│   └── ...
├── supabase/
│   ├── functions/         # Edge functions
│   └── migrations/        # Database migrations
└── ...
```

#### Key Components

- **Authentication**: `src/contexts/AuthContext.tsx`
- **Project Generation**: `src/pages/Generate.tsx`
- **Dashboard**: `src/pages/Dashboard.tsx`
- **Manual Stack Function**: `supabase/functions/generate-project/index.ts`

## 🔧 Configuration

### Environment Variables

| Variable                        | Description               | Required |
| ------------------------------- | ------------------------- | -------- |
| `VITE_SUPABASE_URL`             | Your Supabase project URL | Yes      |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon/public key  | Yes      |

## 🏗️ Architecture

### Frontend Architecture

- **Component-Based**: Modular React components
- **Context API**: Global state management for authentication
- **React Query**: Server state management and caching
- **Protected Routes**: Authentication-based route protection

### Backend Architecture

- **Supabase Edge Functions**: Serverless API endpoints
- **PostgreSQL**: Primary database
- **File Storage**: Automatic ZIP file generation and storage
- **Real-time**: Live updates for project status

### Manual Stack Pipeline

1. User submits project requirements
2. Frontend sends request to Supabase Edge Function
3. Edge Function processes requirements with manual stack logic
4. Manual stack generates complete project structure
5. Project files are zipped and stored
6. User receives download link

## 🧪 Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run build:dev       # Build for development
npm run preview         # Preview production build

# Code Quality
npm run lint            # Run ESLint
```

### Code Style

- **ESLint**: Code linting and formatting
- **TypeScript**: Strict type checking
- **Prettier**: Code formatting (via ESLint)

### Testing

Currently, the project uses manual testing. Future updates may include:

- Unit tests with Vitest
- Integration tests
- E2E tests with Playwright

## 🚢 Deployment

### Using Lovable (Recommended)

1. Push your changes to the repository
2. Open your Lovable project
3. Click "Share" → "Publish"
4. Your app will be live with a `.lovable.app` domain

### Manual Deployment

1. Build the project: `npm run build`
2. Deploy the `dist/` folder to your hosting provider
3. Set up environment variables on your hosting platform
4. Ensure Supabase is properly configured

### Environment Setup for Production

- Set all environment variables
- Configure Supabase project settings
- Set up proper CORS policies
- Enable Row Level Security (RLS) on database tables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Use meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Supabase** - Open source backend-as-a-service
- **shadcn/ui** - Beautiful UI components
- **Tailwind CSS** - Utility-first CSS framework
- **Manual Stack** - Hand-crafted development approach

## 📞 Support

If you have any questions or need help:

- 📧 **Email**: [your-email@example.com]
- 💬 **GitHub Issues**: [Create an issue](https://github.com/yourusername/project-genie/issues)
- 📖 **Documentation**: Check out the [Wiki](https://github.com/yourusername/project-genie/wiki)

## 🔄 Changelog

### [v1.0.0] - 2024-12-XX

- Initial release
- Manual stack project generation
- Multiple tech stack support
- User authentication and dashboard
- File download functionality

---

<div align="center">
  <p>Built with ❤️ by manual stack and modern web technologies</p>
  <p>
    <a href="#features">Features</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#usage">Usage</a> •
    <a href="#contributing">Contributing</a>
  </p>
</div>
