import { useState } from 'react';
import { useGetMyIssues, useUpdateIssueStatus } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Calendar, MapPin, Image as ImageIcon } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import type { Issue, IssueStatus } from '../backend';
import { useTranslation, type Language } from '../lib/translations';
import IssueProgressTimeline from '../components/IssueProgressTimeline';
import EvidenceCard from '../components/EvidenceCard';

interface MyCasesPageProps {
  language?: Language;
}

export default function MyCasesPage({ language = 'en' }: MyCasesPageProps) {
  const t = useTranslation(language);
  const { data: issues, isLoading } = useGetMyIssues();
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const updateStatus = useUpdateIssueStatus();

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

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'safety':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'habitability':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
      case 'maintenance':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'harassment':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      case 'leaseViolation':
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  const handleStatusChange = (issueId: string, newStatus: IssueStatus) => {
    updateStatus.mutate({ id: issueId, status: newStatus });
  };

  const filterIssues = (status: string) => {
    if (!issues) return [];
    if (status === 'all') return issues;
    return issues.filter(issue => issue.status === status);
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">{t.myCases}</h2>
        <p className="text-muted-foreground">
          {t.viewManageCases}
        </p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">{t.all} ({issues?.length || 0})</TabsTrigger>
          <TabsTrigger value="reported">{t.reported} ({filterIssues('reported').length})</TabsTrigger>
          <TabsTrigger value="acknowledged">{t.acknowledged} ({filterIssues('acknowledged').length})</TabsTrigger>
          <TabsTrigger value="inProgress">{t.inProgress} ({filterIssues('inProgress').length})</TabsTrigger>
          <TabsTrigger value="resolved">{t.resolved} ({filterIssues('resolved').length})</TabsTrigger>
        </TabsList>

        {['all', 'reported', 'acknowledged', 'inProgress', 'resolved'].map((status) => (
          <TabsContent key={status} value={status} className="mt-6">
            {filterIssues(status).length === 0 ? (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">{t.noCasesFound}</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filterIssues(status).map((issue) => (
                  <Card key={issue.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedIssue(issue)}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="mb-2">{issue.title}</CardTitle>
                          <CardDescription className="line-clamp-2">
                            {issue.description}
                          </CardDescription>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge className={getSeverityColor(issue.severity)}>
                            {language === 'es' ? 
                              (issue.severity === 'low' ? 'Baja' : 
                               issue.severity === 'medium' ? 'Media' : 
                               issue.severity === 'high' ? 'Alta' : 'Crítica') 
                              : issue.severity}
                          </Badge>
                          <Badge className={getCategoryColor(issue.category)}>
                            {issue.category.replace(/([A-Z])/g, ' $1').trim()}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDistanceToNow(Number(issue.timestamp) / 1000000, { addSuffix: true })}</span>
                        </div>
                        {issue.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{issue.location}</span>
                          </div>
                        )}
                        {issue.media.length > 0 && (
                          <div className="flex items-center gap-1">
                            <ImageIcon className="h-4 w-4" />
                            <span>{issue.media.length} {language === 'es' ? 'adjunto(s)' : 'attachment(s)'}</span>
                          </div>
                        )}
                      </div>
                      
                      <IssueProgressTimeline currentStatus={issue.status} language={language} />
                      
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{language === 'es' ? 'Estado:' : 'Status:'}</span>
                        <Select
                          value={issue.status}
                          onValueChange={(value) => handleStatusChange(issue.id, value as IssueStatus)}
                        >
                          <SelectTrigger className="w-[180px]" onClick={(e) => e.stopPropagation()}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="reported">{t.reported}</SelectItem>
                            <SelectItem value="acknowledged">{t.acknowledged}</SelectItem>
                            <SelectItem value="inProgress">{t.inProgress}</SelectItem>
                            <SelectItem value="resolved">{t.resolved}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Issue Detail Modal */}
      <Dialog open={!!selectedIssue} onOpenChange={() => setSelectedIssue(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedIssue && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedIssue.title}</DialogTitle>
                <DialogDescription>
                  {t.caseId}: {selectedIssue.id}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <Badge className={getSeverityColor(selectedIssue.severity)}>
                    {language === 'es' ? 
                      (selectedIssue.severity === 'low' ? 'Baja' : 
                       selectedIssue.severity === 'medium' ? 'Media' : 
                       selectedIssue.severity === 'high' ? 'Alta' : 'Crítica') 
                      : selectedIssue.severity} {t.severity}
                  </Badge>
                  <Badge className={getCategoryColor(selectedIssue.category)}>
                    {selectedIssue.category.replace(/([A-Z])/g, ' $1').trim()}
                  </Badge>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">{t.description}</h4>
                  <p className="text-muted-foreground">{selectedIssue.description}</p>
                </div>

                <IssueProgressTimeline currentStatus={selectedIssue.status} language={language} />

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">{t.reportedOn}</h4>
                    <p className="text-sm text-muted-foreground">
                      {format(Number(selectedIssue.timestamp) / 1000000, 'PPpp')}
                    </p>
                  </div>
                  {selectedIssue.location && (
                    <div>
                      <h4 className="font-semibold mb-2">{t.location}</h4>
                      <p className="text-sm text-muted-foreground">{selectedIssue.location}</p>
                    </div>
                  )}
                </div>

                {selectedIssue.media.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3">{t.evidence} ({selectedIssue.media.length})</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {selectedIssue.media.map((evidence, index) => (
                        <EvidenceCard
                          key={index}
                          evidence={evidence}
                          index={index}
                          language={language}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-semibold mb-2">{t.updateStatus}</h4>
                  <Select
                    value={selectedIssue.status}
                    onValueChange={(value) => handleStatusChange(selectedIssue.id, value as IssueStatus)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="reported">{t.reported}</SelectItem>
                      <SelectItem value="acknowledged">{t.acknowledged}</SelectItem>
                      <SelectItem value="inProgress">{t.inProgress}</SelectItem>
                      <SelectItem value="resolved">{t.resolved}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
