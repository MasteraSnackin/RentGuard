import { Badge } from '@/components/ui/badge';
import { CheckCircle, MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';
import type { Evidence } from '../backend';

interface EvidenceCardProps {
  evidence: Evidence;
  index: number;
  language?: 'en' | 'es';
}

export default function EvidenceCard({ evidence, index, language = 'en' }: EvidenceCardProps) {
  return (
    <div className="relative aspect-square rounded-lg overflow-hidden border border-border group">
      <img
        src={evidence.file.getDirectURL()}
        alt={`Evidence ${index + 1}`}
        className="w-full h-full object-cover"
      />
      
      {/* Verification overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute bottom-0 left-0 right-0 p-3 space-y-2">
          {evidence.verified && (
            <Badge className="bg-green-500 text-white">
              <CheckCircle className="h-3 w-3 mr-1" />
              {language === 'es' ? 'Verificado' : 'Verified'}
            </Badge>
          )}
          
          <div className="flex items-center gap-1 text-xs text-white">
            <Clock className="h-3 w-3" />
            <span>{format(Number(evidence.timestamp) / 1000000, 'PPp')}</span>
          </div>
          
          {evidence.location && (
            <div className="flex items-center gap-1 text-xs text-white">
              <MapPin className="h-3 w-3" />
              <span>{evidence.location}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
