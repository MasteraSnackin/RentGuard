import { useState } from 'react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProfileSetupModal() {
  const [name, setName] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [location, setLocation] = useState('');
  const [language, setLanguage] = useState('en');
  const saveProfile = useSaveCallerUserProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && location.trim()) {
      saveProfile.mutate({
        name: name.trim(),
        contactDetails: contactDetails.trim(),
        location: location.trim(),
        language,
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{language === 'es' ? 'Bienvenido a RentGuard' : 'Welcome to RentGuard'}</CardTitle>
          <CardDescription>
            {language === 'es' 
              ? 'Por favor completa tu perfil para comenzar'
              : 'Please complete your profile to get started'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="language">
                {language === 'es' ? 'Idioma / Language' : 'Language / Idioma'}
              </Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="name">
                {language === 'es' ? 'Nombre Completo *' : 'Full Name *'}
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={language === 'es' ? 'Ingresa tu nombre completo' : 'Enter your full name'}
                required
              />
            </div>
            <div>
              <Label htmlFor="contact">
                {language === 'es' ? 'Detalles de Contacto' : 'Contact Details'}
              </Label>
              <Input
                id="contact"
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                placeholder={language === 'es' ? 'Correo electrónico o teléfono' : 'Email or phone number'}
              />
            </div>
            <div>
              <Label htmlFor="location">
                {language === 'es' ? 'Ubicación/Jurisdicción *' : 'Location/Jurisdiction *'}
              </Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={language === 'es' ? 'Ciudad, Estado o Provincia' : 'City, State or Province'}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full"
              disabled={saveProfile.isPending || !name.trim() || !location.trim()}
            >
              {saveProfile.isPending 
                ? (language === 'es' ? 'Guardando...' : 'Saving...') 
                : (language === 'es' ? 'Completar Configuración' : 'Complete Setup')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
