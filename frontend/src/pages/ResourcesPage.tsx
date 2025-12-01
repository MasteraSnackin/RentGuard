import { useState } from 'react';
import { useGetCallerUserProfile, useSearchLegalResources } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { BookOpen, FileText, Phone, Scale, Copy, Check, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useTranslation, type Language } from '../lib/translations';

interface ResourcesPageProps {
  language?: Language;
}

export default function ResourcesPage({ language = 'en' }: ResourcesPageProps) {
  const t = useTranslation(language);
  const { data: userProfile } = useGetCallerUserProfile();
  const [searchTerm, setSearchTerm] = useState('');
  const { data: searchResults, isLoading: searchLoading } = useSearchLegalResources(searchTerm);
  const [copiedTemplate, setCopiedTemplate] = useState<string | null>(null);

  const letterTemplates = [
    {
      id: 'repair-request',
      title: language === 'es' ? 'Carta de Solicitud de Reparación' : 'Repair Request Letter',
      description: language === 'es' ? 'Solicitud formal de reparaciones' : 'Formal request for repairs to be made',
      content: language === 'es' ? `[Tu Nombre]
[Tu Dirección]
[Ciudad, Estado Código Postal]
[Fecha]

[Nombre del Propietario]
[Dirección del Propietario]
[Ciudad, Estado Código Postal]

Estimado/a [Nombre del Propietario],

Le escribo para solicitar formalmente reparaciones en mi unidad de alquiler en [Tu Dirección]. Los siguientes problemas requieren atención inmediata:

[Lista de problemas específicos con fechas en que se notaron por primera vez]

Estas condiciones afectan la habitabilidad de la unidad y pueden violar los códigos de vivienda locales. Solicito que estas reparaciones se completen dentro de [plazo razonable, típicamente 14-30 días].

Por favor contácteme al [Tu Teléfono] o [Tu Correo Electrónico] para programar las reparaciones.

Gracias por su pronta atención a este asunto.

Atentamente,
[Tu Nombre]` : `[Your Name]
[Your Address]
[City, State ZIP]
[Date]

[Landlord Name]
[Landlord Address]
[City, State ZIP]

Dear [Landlord Name],

I am writing to formally request repairs to my rental unit at [Your Address]. The following issues require immediate attention:

[List specific issues with dates when they were first noticed]

These conditions affect the habitability of the unit and may violate local housing codes. I request that these repairs be completed within [reasonable timeframe, typically 14-30 days].

Please contact me at [Your Phone] or [Your Email] to schedule the repairs.

Thank you for your prompt attention to this matter.

Sincerely,
[Your Name]`,
    },
    {
      id: 'complaint-letter',
      title: language === 'es' ? 'Carta de Queja Formal' : 'Formal Complaint Letter',
      description: language === 'es' ? 'Documentar problemas serios o violaciones' : 'Document serious issues or violations',
      content: language === 'es' ? `[Tu Nombre]
[Tu Dirección]
[Ciudad, Estado Código Postal]
[Fecha]

[Nombre del Propietario]
[Dirección del Propietario]
[Ciudad, Estado Código Postal]

Estimado/a [Nombre del Propietario],

Le escribo para documentar formalmente mi queja sobre [problema específico] en mi unidad de alquiler ubicada en [Tu Dirección].

DESCRIPCIÓN DEL PROBLEMA:
[Descripción detallada del problema]

IMPACTO:
[Cómo esto afecta tus condiciones de vida]

COMUNICACIÓN PREVIA:
[Lista de intentos previos para resolver este problema]

Solicito acción inmediata para resolver este asunto. Si este problema no se aborda dentro de [plazo razonable], puede que necesite tomar medidas adicionales incluyendo contactar a las autoridades de vivienda locales.

Por favor responda por escrito dentro de 7 días.

Atentamente,
[Tu Nombre]` : `[Your Name]
[Your Address]
[City, State ZIP]
[Date]

[Landlord Name]
[Landlord Address]
[City, State ZIP]

Dear [Landlord Name],

I am writing to formally document my complaint regarding [specific issue] at my rental unit located at [Your Address].

ISSUE DESCRIPTION:
[Detailed description of the problem]

IMPACT:
[How this affects your living conditions]

PREVIOUS COMMUNICATION:
[List any previous attempts to resolve this issue]

I am requesting immediate action to resolve this matter. If this issue is not addressed within [reasonable timeframe], I may need to pursue further action including contacting local housing authorities.

Please respond in writing within 7 days.

Sincerely,
[Your Name]`,
    },
    {
      id: 'security-deposit',
      title: language === 'es' ? 'Solicitud de Devolución de Depósito de Seguridad' : 'Security Deposit Return Request',
      description: language === 'es' ? 'Solicitar devolución del depósito de seguridad' : 'Request return of security deposit',
      content: language === 'es' ? `[Tu Nombre]
[Tu Nueva Dirección]
[Ciudad, Estado Código Postal]
[Fecha]

[Nombre del Propietario]
[Dirección del Propietario]
[Ciudad, Estado Código Postal]

Estimado/a [Nombre del Propietario],

Esta carta sirve como solicitud formal para la devolución de mi depósito de seguridad para la unidad de alquiler en [Dirección Anterior]. Mi contrato terminó el [Fecha de Fin], y desocupé las instalaciones el [Fecha de Mudanza].

La unidad se dejó en buenas condiciones, con desgaste normal. Completé una inspección de mudanza el [Fecha] y [recibí/no recibí] una copia del informe de inspección.

Según la ley de [Estado], los depósitos de seguridad deben devolverse dentro de [plazo, típicamente 14-30 días]. Por favor envíe el reembolso de mi depósito y un estado de cuenta detallado de cualquier deducción a mi nueva dirección listada arriba.

Si tiene alguna pregunta, por favor contácteme al [Tu Teléfono] o [Tu Correo Electrónico].

Gracias por su pronta atención.

Atentamente,
[Tu Nombre]` : `[Your Name]
[Your New Address]
[City, State ZIP]
[Date]

[Landlord Name]
[Landlord Address]
[City, State ZIP]

Dear [Landlord Name],

This letter serves as a formal request for the return of my security deposit for the rental unit at [Previous Address]. My lease ended on [End Date], and I vacated the premises on [Move-out Date].

The unit was left in good condition, with normal wear and tear. I completed a move-out inspection on [Date] and [received/did not receive] a copy of the inspection report.

According to [State] law, security deposits must be returned within [timeframe, typically 14-30 days]. Please send my deposit refund and an itemized statement of any deductions to my new address listed above.

If you have any questions, please contact me at [Your Phone] or [Your Email].

Thank you for your prompt attention.

Sincerely,
[Your Name]`,
    },
  ];

  const handleCopyTemplate = (templateId: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedTemplate(templateId);
    toast.success(language === 'es' ? 'Plantilla copiada al portapapeles' : 'Template copied to clipboard');
    setTimeout(() => setCopiedTemplate(null), 2000);
  };

  const handleSearch = () => {
    // Search is triggered automatically by the query
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">{t.legalResources}</h2>
        <p className="text-muted-foreground">
          {t.accessTenantRights}
        </p>
      </div>

      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">{t.letterTemplates}</TabsTrigger>
          <TabsTrigger value="rights">{t.tenantRights}</TabsTrigger>
          <TabsTrigger value="contacts">{t.legalContacts}</TabsTrigger>
        </TabsList>

        {/* Letter Templates */}
        <TabsContent value="templates" className="mt-6 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.preWrittenTemplates}</CardTitle>
              <CardDescription>
                {t.professionalTemplates}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {letterTemplates.map((template) => (
                <Card key={template.id} className="border-2">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{template.title}</CardTitle>
                        <CardDescription>{template.description}</CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyTemplate(template.id, template.content)}
                      >
                        {copiedTemplate === template.id ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            {t.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-2" />
                            {t.copy}
                          </>
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono">
                      {template.content}
                    </pre>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tenant Rights */}
        <TabsContent value="rights" className="mt-6 space-y-4">
          {/* Search Bar */}
          <Card>
            <CardHeader>
              <CardTitle>{t.searchResources}</CardTitle>
              <CardDescription>
                {t.searchByTitle}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t.searchByTitle}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch}>
                  <Search className="h-4 w-4 mr-2" />
                  {t.search}
                </Button>
              </div>
            </CardContent>
          </Card>

          {searchTerm && searchResults && (
            <Card>
              <CardHeader>
                <CardTitle>{language === 'es' ? 'Resultados de Búsqueda' : 'Search Results'}</CardTitle>
              </CardHeader>
              <CardContent>
                {searchLoading ? (
                  <div className="text-center py-8">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
                    <p className="text-muted-foreground">{t.loading}</p>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="text-center py-8">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">{language === 'es' ? 'No se encontraron recursos' : 'No resources found'}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {searchResults.map((resource) => (
                      <Card key={resource.id} className="border-2">
                        <CardHeader>
                          <div className="flex items-start gap-3">
                            <Scale className="h-5 w-5 text-primary mt-1" />
                            <div>
                              <CardTitle className="text-lg">{resource.title}</CardTitle>
                              <CardDescription className="capitalize">
                                {resource.type} • {resource.jurisdiction}
                              </CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {resource.content}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {!searchTerm && userProfile?.location && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>{t.tenantRightsFor} {userProfile.location}</CardTitle>
                  <CardDescription>
                    {t.legalResourcesSpecific}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">{t.noResourcesAvailable}</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      {t.checkBackLater}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* General Rights Info */}
              <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/20 dark:to-green-950/20 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-primary">{t.generalTenantRights}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {language === 'es' ? (
                    <>
                      <p>• <strong>Habitabilidad:</strong> Derecho a un espacio de vida seguro y sanitario</p>
                      <p>• <strong>Privacidad:</strong> El propietario debe dar aviso antes de entrar</p>
                      <p>• <strong>Reparaciones:</strong> Derecho a solicitar y recibir reparaciones necesarias</p>
                      <p>• <strong>Depósito de Seguridad:</strong> Derecho a deducciones detalladas y devolución oportuna</p>
                      <p>• <strong>No Discriminación:</strong> Protección contra prácticas discriminatorias</p>
                      <p>• <strong>Represalias:</strong> Protección contra represalias por hacer valer derechos</p>
                    </>
                  ) : (
                    <>
                      <p>• <strong>Habitability:</strong> Right to a safe, sanitary living space</p>
                      <p>• <strong>Privacy:</strong> Landlord must provide notice before entry</p>
                      <p>• <strong>Repairs:</strong> Right to request and receive necessary repairs</p>
                      <p>• <strong>Security Deposit:</strong> Right to itemized deductions and timely return</p>
                      <p>• <strong>Non-Discrimination:</strong> Protection from discriminatory practices</p>
                      <p>• <strong>Retaliation:</strong> Protection from retaliation for asserting rights</p>
                    </>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Legal Contacts */}
        <TabsContent value="contacts" className="mt-6 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.legalAidSupport}</CardTitle>
              <CardDescription>
                {t.resourcesForLegalAssistance}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Card className="border-2">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <CardTitle className="text-lg">
                          {language === 'es' ? 'Línea de Ayuda Legal' : 'Legal Aid Hotline'}
                        </CardTitle>
                        <CardDescription>
                          {language === 'es' ? 'Asesoramiento legal gratuito para inquilinos' : 'Free legal advice for tenants'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {language === 'es' 
                        ? 'Contacta a tu sociedad de ayuda legal local para asistencia legal gratuita o de bajo costo. Busca en línea "[Tu Ciudad] ayuda legal derechos de inquilinos"'
                        : 'Contact your local legal aid society for free or low-cost legal assistance. Search online for "[Your City] legal aid tenant rights"'}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-2">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <Users className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <CardTitle className="text-lg">
                          {language === 'es' ? 'Sindicatos de Inquilinos' : 'Tenant Unions'}
                        </CardTitle>
                        <CardDescription>
                          {language === 'es' ? 'Organización comunitaria y apoyo' : 'Community organizing and support'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {language === 'es'
                        ? 'Únete o forma un sindicato de inquilinos para abogar colectivamente por mejores condiciones de vivienda. Busca organizaciones locales de inquilinos en tu área.'
                        : 'Join or form a tenant union to collectively advocate for better housing conditions. Search for local tenant organizations in your area.'}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-2">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <Scale className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <CardTitle className="text-lg">
                          {language === 'es' ? 'Tribunal de Vivienda' : 'Housing Court'}
                        </CardTitle>
                        <CardDescription>
                          {language === 'es' ? 'Procedimientos legales y mediación' : 'Legal proceedings and mediation'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {language === 'es'
                        ? 'Tu tribunal de vivienda local puede proporcionar información sobre derechos de inquilinos y servicios de mediación. Muchos tribunales ofrecen recursos de autoayuda.'
                        : 'Your local housing court can provide information on tenant rights and mediation services. Many courts offer self-help resources.'}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-2">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <CardTitle className="text-lg">
                          {language === 'es' ? 'Inspectores de Vivienda' : 'Housing Inspectors'}
                        </CardTitle>
                        <CardDescription>
                          {language === 'es' ? 'Reportar violaciones de código' : 'Report code violations'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {language === 'es'
                        ? 'Contacta a tu departamento local de vivienda o construcción para reportar violaciones de código y solicitar inspecciones de condiciones inseguras.'
                        : 'Contact your local housing or building department to report code violations and request inspections of unsafe conditions.'}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/20 dark:to-green-950/20 border-primary/20">
            <CardHeader>
              <CardTitle className="text-primary">
                {language === 'es' ? 'Notas Importantes' : 'Important Notes'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {language === 'es' ? (
                <>
                  <p>• Documenta todo: Mantén registros de todas las comunicaciones y problemas</p>
                  <p>• Conoce tus leyes locales: Los derechos de inquilinos varían según la jurisdicción</p>
                  <p>• Busca asesoramiento legal: Consulta con un abogado para problemas serios</p>
                  <p>• Actúa con prontitud: Muchos derechos de inquilinos tienen límites de tiempo</p>
                </>
              ) : (
                <>
                  <p>• Document everything: Keep records of all communications and issues</p>
                  <p>• Know your local laws: Tenant rights vary by jurisdiction</p>
                  <p>• Seek legal advice: Consult with a lawyer for serious issues</p>
                  <p>• Act promptly: Many tenant rights have time limits</p>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { Users } from 'lucide-react';
