import { CheckCircle, Circle, Clock } from 'lucide-react';
import { IssueStatus } from '../backend';

interface IssueProgressTimelineProps {
  currentStatus: IssueStatus;
  language?: 'en' | 'es';
}

export default function IssueProgressTimeline({ currentStatus, language = 'en' }: IssueProgressTimelineProps) {
  const stages = [
    { key: 'reported', label: language === 'es' ? 'Reportado' : 'Reported' },
    { key: 'acknowledged', label: language === 'es' ? 'Reconocido' : 'Acknowledged' },
    { key: 'inProgress', label: language === 'es' ? 'En Progreso' : 'In Progress' },
    { key: 'resolved', label: language === 'es' ? 'Resuelto' : 'Resolved' },
  ];

  const statusOrder = ['reported', 'acknowledged', 'inProgress', 'resolved'];
  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="py-4">
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-border">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${(currentIndex / (stages.length - 1)) * 100}%` }}
          />
        </div>

        {/* Stage markers */}
        {stages.map((stage, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={stage.key} className="flex flex-col items-center relative z-10 flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isCompleted
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
              >
                {isCompleted ? (
                  isCurrent ? (
                    <Clock className="h-5 w-5" />
                  ) : (
                    <CheckCircle className="h-5 w-5" />
                  )
                ) : (
                  <Circle className="h-5 w-5" />
                )}
              </div>
              <span
                className={`text-xs mt-2 text-center font-medium ${
                  isCompleted ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
