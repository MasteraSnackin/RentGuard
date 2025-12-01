import { useGetActiveCases, useGetCallerUserProfile } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Clock, CheckCircle, TrendingUp, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useTranslation, type Language } from '../lib/translations';
import IssueProgressTimeline from '../components/IssueProgressTimeline';

interface DashboardPageProps {
  language?: Language;
}

export default function DashboardPage({ language = 'en' }: DashboardPageProps) {
  const t = useTranslation(language);
  const { data: activeCases, isLoading } = useGetActiveCases();
  const { data: userProfile } = useGetCallerUserProfile();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-destructive text-destructive-foreground';
      case 'high':
        return 'bg-orange-500 text-white';
      case 'medium':
        return 'bg-yellow-500 text-white';
      case 'low':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'inProgress':
      case 'acknowledged':
        return <Clock className="h-5 w-5 text-blue-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t.loading}</p>
        </div>
      </div>
    );
  }

  const criticalCases = activeCases?.filter(c => c.severity === 'critical').length || 0;
  const highCases = activeCases?.filter(c => c.severity === 'high').length || 0;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">
          {t.welcomeBack}, {userProfile?.name || 'Tenant'}!
        </h2>
        <p className="text-muted-foreground">
          {t.dashboardOverview}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.activeCases}</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCases?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t.issuesBeingTracked}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.criticalIssues}</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalCases}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t.requireImmediateAttention}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.highPriority}</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{highCases}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t.needFollowUpSoon}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Active Cases List */}
      <Card>
        <CardHeader>
          <CardTitle>{t.recentActiveCases}</CardTitle>
          <CardDescription>
            {t.recentActiveCasesDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!activeCases || activeCases.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{t.noActiveCases}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {t.useCamera}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {activeCases.slice(0, 5).map((issue) => (
                <div
                  key={issue.id}
                  className="p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-1">
                      {getStatusIcon(issue.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-semibold text-foreground">{issue.title}</h4>
                        <Badge className={getSeverityColor(issue.severity)}>
                          {language === 'es' ? 
                            (issue.severity === 'low' ? 'Baja' : 
                             issue.severity === 'medium' ? 'Media' : 
                             issue.severity === 'high' ? 'Alta' : 'Crítica') 
                            : issue.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {issue.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="capitalize">{issue.category.replace(/([A-Z])/g, ' $1').trim()}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(Number(issue.timestamp) / 1000000, { addSuffix: true })}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Progress Timeline */}
                  <IssueProgressTimeline currentStatus={issue.status} language={language} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/20 dark:to-green-950/20 border-primary/20">
        <CardHeader>
          <CardTitle className="text-primary">{t.quickTips}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {language === 'es' ? (
            <>
              <p>• Documenta problemas inmediatamente con fotos y descripciones detalladas</p>
              <p>• Mantén toda comunicación con tu propietario registrada en el sistema</p>
              <p>• Consulta la pestaña de Recursos para plantillas legales e información sobre derechos de inquilinos</p>
              <p>• Actualiza el estado del caso a medida que las situaciones progresan para rastrear tu línea de tiempo</p>
            </>
          ) : (
            <>
              <p>• Document issues immediately with photos and detailed descriptions</p>
              <p>• Keep all communication with your landlord logged in the system</p>
              <p>• Check the Resources tab for legal templates and tenant rights information</p>
              <p>• Update case status as situations progress to track your timeline</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
