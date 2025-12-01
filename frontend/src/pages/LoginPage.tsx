import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Shield, FileText, Users, Camera } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-blue-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-12 text-center">
          <div className="flex items-center justify-center mb-4">
            <img 
              src="/assets/generated/rentguard-logo-transparent.dim_200x200.png" 
              alt="RentGuard Logo" 
              className="h-20 w-20"
            />
          </div>
          <h1 className="text-4xl font-bold text-primary mb-2">RentGuard</h1>
          <p className="text-lg text-muted-foreground">Tenant Rights Protection Platform</p>
        </header>

        {/* Hero Section */}
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-center mb-12">
          <div>
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Protect Your Rights as a Tenant
            </h2>
            <p className="text-lg text-muted-foreground mb-6">
              Document housing issues, track communications with landlords, access legal resources, 
              and connect with your community for better housing conditions.
            </p>
            <Button 
              onClick={login} 
              disabled={isLoggingIn}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isLoggingIn ? 'Logging in...' : 'Get Started'}
            </Button>
          </div>
          <div className="hidden md:block">
            <img 
              src="/assets/generated/tenant-documenting.dim_800x600.jpg" 
              alt="Tenant documenting issues" 
              className="rounded-lg shadow-xl"
            />
          </div>
        </div>

        {/* Features */}
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-6 mb-12">
          <div className="bg-card p-6 rounded-lg shadow-md text-center">
            <Camera className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="font-semibold mb-2 text-card-foreground">Document Issues</h3>
            <p className="text-sm text-muted-foreground">
              Capture photos and videos with timestamps
            </p>
          </div>
          <div className="bg-card p-6 rounded-lg shadow-md text-center">
            <FileText className="h-12 w-12 text-accent mx-auto mb-4" />
            <h3 className="font-semibold mb-2 text-card-foreground">Track Communications</h3>
            <p className="text-sm text-muted-foreground">
              Log all interactions with landlords
            </p>
          </div>
          <div className="bg-card p-6 rounded-lg shadow-md text-center">
            <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="font-semibold mb-2 text-card-foreground">Legal Resources</h3>
            <p className="text-sm text-muted-foreground">
              Access tenant rights guides and templates
            </p>
          </div>
          <div className="bg-card p-6 rounded-lg shadow-md text-center">
            <Users className="h-12 w-12 text-accent mx-auto mb-4" />
            <h3 className="font-semibold mb-2 text-card-foreground">Community</h3>
            <p className="text-sm text-muted-foreground">
              Share experiences and rate landlords
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-sm text-muted-foreground">
          <p>© 2025. Built with love using <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">caffeine.ai</a></p>
        </footer>
      </div>
    </div>
  );
}
