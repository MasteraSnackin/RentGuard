import { useState, useRef } from 'react';
import { useCreateIssue } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, Upload, X, Image as ImageIcon } from 'lucide-react';
import { IssueCategory, SeverityLevel, ExternalBlob, type Evidence } from '../backend';
import { useCamera } from '../camera/useCamera';
import { useTranslation, type Language } from '../lib/translations';

interface DocumentIssueModalProps {
  onClose: () => void;
  language?: Language;
}

export default function DocumentIssueModal({ onClose, language = 'en' }: DocumentIssueModalProps) {
  const t = useTranslation(language);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>(IssueCategory.maintenance);
  const [severity, setSeverity] = useState<SeverityLevel>(SeverityLevel.medium);
  const [location, setLocation] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createIssue = useCreateIssue();

  const {
    isActive,
    isSupported,
    error: cameraError,
    startCamera,
    stopCamera,
    capturePhoto,
    videoRef,
    canvasRef,
  } = useCamera({ facingMode: 'environment' });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setMediaFiles([...mediaFiles, ...newFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setMediaFiles(mediaFiles.filter((_, i) => i !== index));
  };

  const handleCameraCapture = async () => {
    const photo = await capturePhoto();
    if (photo) {
      setMediaFiles([...mediaFiles, photo]);
      setShowCamera(false);
      stopCamera();
    }
  };

  const handleStartCamera = async () => {
    setShowCamera(true);
    await startCamera();
  };

  const handleStopCamera = () => {
    setShowCamera(false);
    stopCamera();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) return;

    try {
      // Convert files to Evidence objects with metadata
      const mediaEvidence: Evidence[] = [];
      for (let i = 0; i < mediaFiles.length; i++) {
        const file = mediaFiles[i];
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress((prev) => ({ ...prev, [file.name]: percentage }));
        });
        
        mediaEvidence.push({
          file: blob,
          timestamp: BigInt(Date.now() * 1000000),
          location: location.trim() || undefined,
          verified: true,
        });
      }

      await createIssue.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        category,
        severity,
        location: location.trim() || null,
        media: mediaEvidence,
      });

      onClose();
    } catch (error) {
      console.error('Failed to create issue:', error);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.documentHousingIssue}</DialogTitle>
          <DialogDescription>
            {t.recordDetails}
          </DialogDescription>
        </DialogHeader>

        {showCamera ? (
          <div className="space-y-4">
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            {cameraError && (
              <div className="text-sm text-destructive">
                Camera error: {cameraError.message}
              </div>
            )}
            <div className="flex gap-2">
              <Button onClick={handleCameraCapture} disabled={!isActive} className="flex-1">
                <Camera className="h-4 w-4 mr-2" />
                {t.capturePhoto}
              </Button>
              <Button onClick={handleStopCamera} variant="outline">
                {t.cancel}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="title">{t.issueTitle} *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={language === 'es' ? 'Breve descripción del problema' : 'Brief description of the issue'}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">{t.detailedDescription} *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={language === 'es' ? 'Proporciona información detallada sobre el problema...' : 'Provide detailed information about the issue...'}
                rows={4}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">{t.category} *</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as IssueCategory)}>
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={IssueCategory.maintenance}>{t.maintenance}</SelectItem>
                    <SelectItem value={IssueCategory.safety}>{t.safety}</SelectItem>
                    <SelectItem value={IssueCategory.habitability}>{t.habitability}</SelectItem>
                    <SelectItem value={IssueCategory.harassment}>{t.harassment}</SelectItem>
                    <SelectItem value={IssueCategory.leaseViolation}>{t.leaseViolation}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="severity">{t.severityLevel} *</Label>
                <Select value={severity} onValueChange={(value) => setSeverity(value as SeverityLevel)}>
                  <SelectTrigger id="severity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SeverityLevel.low}>{t.low}</SelectItem>
                    <SelectItem value={SeverityLevel.medium}>{t.medium}</SelectItem>
                    <SelectItem value={SeverityLevel.high}>{t.high}</SelectItem>
                    <SelectItem value={SeverityLevel.critical}>{t.critical}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="location">{t.locationOptional}</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={language === 'es' ? 'Ubicación específica dentro de la propiedad' : 'Specific location within property'}
              />
            </div>

            <div>
              <Label>{t.evidencePhotosVideos}</Label>
              <div className="space-y-3 mt-2">
                <div className="flex gap-2">
                  {isSupported && (
                    <Button
                      type="button"
                      onClick={handleStartCamera}
                      variant="outline"
                      className="flex-1"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      {t.takePhoto}
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="flex-1"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {t.uploadFiles}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                {mediaFiles.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {mediaFiles.map((file, index) => (
                      <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-border group">
                        {file.type.startsWith('image/') ? (
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Evidence ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted">
                            <ImageIcon className="h-8 w-8 text-muted-foreground" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        {uploadProgress[file.name] !== undefined && uploadProgress[file.name] < 100 && (
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{ width: `${uploadProgress[file.name]}%` }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="submit"
                disabled={createIssue.isPending || !title.trim() || !description.trim()}
                className="flex-1"
              >
                {createIssue.isPending ? t.documenting : t.documentIssue}
              </Button>
              <Button type="button" onClick={onClose} variant="outline">
                {t.cancel}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
