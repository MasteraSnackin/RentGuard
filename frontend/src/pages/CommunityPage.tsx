import { useState } from 'react';
import { useGetLandlordRatings, useSubmitLandlordRating, useSearchLandlords, useFilterLandlordsByRating } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Star, Users, MessageSquare, Filter } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useTranslation, type Language } from '../lib/translations';

interface CommunityPageProps {
  language?: Language;
}

export default function CommunityPage({ language = 'en' }: CommunityPageProps) {
  const t = useTranslation(language);
  const [searchLandlord, setSearchLandlord] = useState('');
  const [selectedLandlord, setSelectedLandlord] = useState('');
  const [minRating, setMinRating] = useState<number>(0);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [newRating, setNewRating] = useState({
    landlord: '',
    rating: 3,
    comments: '',
  });
  
  const { data: ratings, isLoading } = useGetLandlordRatings(selectedLandlord);
  const { data: searchResults } = useSearchLandlords(searchLandlord);
  const { data: filteredRatings } = useFilterLandlordsByRating(minRating);
  const submitRating = useSubmitLandlordRating();

  const handleSearch = () => {
    if (searchLandlord.trim()) {
      setSelectedLandlord(searchLandlord.trim());
      setMinRating(0);
    }
  };

  const handleFilter = () => {
    if (minRating > 0) {
      setSelectedLandlord('');
      setSearchLandlord('');
    }
  };

  const handleSubmitRating = () => {
    if (newRating.landlord.trim() && newRating.comments.trim()) {
      submitRating.mutate(
        {
          landlord: newRating.landlord.trim(),
          rating: BigInt(newRating.rating),
          comments: newRating.comments.trim(),
        },
        {
          onSuccess: () => {
            setShowRatingModal(false);
            setNewRating({ landlord: '', rating: 3, comments: '' });
            if (selectedLandlord === newRating.landlord.trim()) {
              setSelectedLandlord('');
              setTimeout(() => setSelectedLandlord(newRating.landlord.trim()), 100);
            }
          },
        }
      );
    }
  };

  const calculateAverageRating = () => {
    if (!ratings || ratings.length === 0) return 0;
    const sum = ratings.reduce((acc, r) => acc + Number(r.rating), 0);
    return (sum / ratings.length).toFixed(1);
  };

  const getRatingDistribution = () => {
    if (!ratings || ratings.length === 0) return [0, 0, 0, 0, 0];
    const dist = [0, 0, 0, 0, 0];
    ratings.forEach(r => {
      const rating = Number(r.rating);
      if (rating >= 1 && rating <= 5) {
        dist[rating - 1]++;
      }
    });
    return dist;
  };

  const displayRatings = minRating > 0 ? filteredRatings : ratings;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">{t.communityDashboard}</h2>
          <p className="text-muted-foreground">
            {t.shareExperiences}
          </p>
        </div>
        <Dialog open={showRatingModal} onOpenChange={setShowRatingModal}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Star className="h-4 w-4 mr-2" />
              {t.rateLandlord}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.rateLandlord}</DialogTitle>
              <DialogDescription>
                {language === 'es' 
                  ? 'Comparte tu experiencia de forma anónima para ayudar a otros inquilinos'
                  : 'Share your experience anonymously to help other tenants'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="landlord-name">
                  {language === 'es' ? 'Nombre del Propietario/Propiedad' : 'Landlord/Property Name'}
                </Label>
                <Input
                  id="landlord-name"
                  value={newRating.landlord}
                  onChange={(e) => setNewRating({ ...newRating, landlord: e.target.value })}
                  placeholder={language === 'es' ? 'Ingresa el nombre del propietario o propiedad' : 'Enter landlord or property name'}
                />
              </div>
              <div>
                <Label>{language === 'es' ? 'Calificación (1-5 estrellas)' : 'Rating (1-5 stars)'}</Label>
                <div className="flex items-center gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating({ ...newRating, rating: star })}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= newRating.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-medium">{newRating.rating} / 5</span>
                </div>
              </div>
              <div>
                <Label htmlFor="comments">{language === 'es' ? 'Comentarios' : 'Comments'}</Label>
                <Textarea
                  id="comments"
                  value={newRating.comments}
                  onChange={(e) => setNewRating({ ...newRating, comments: e.target.value })}
                  placeholder={language === 'es' ? 'Comparte tu experiencia...' : 'Share your experience...'}
                  rows={4}
                />
              </div>
              <Button
                onClick={handleSubmitRating}
                disabled={submitRating.isPending || !newRating.landlord.trim() || !newRating.comments.trim()}
                className="w-full"
              >
                {submitRating.isPending ? t.submitting : t.submit}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle>{t.searchLandlordRatings}</CardTitle>
          <CardDescription>
            {t.enterLandlordName}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={searchLandlord}
              onChange={(e) => setSearchLandlord(e.target.value)}
              placeholder={language === 'es' ? 'Ingresa el nombre del propietario o propiedad...' : 'Enter landlord or property name...'}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch}>{t.search}</Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm">{t.filterByRating}:</Label>
            <Select value={minRating.toString()} onValueChange={(value) => setMinRating(Number(value))}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t.minRating} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">{language === 'es' ? 'Todas' : 'All'}</SelectItem>
                <SelectItem value="1">1+ {language === 'es' ? 'estrellas' : 'stars'}</SelectItem>
                <SelectItem value="2">2+ {language === 'es' ? 'estrellas' : 'stars'}</SelectItem>
                <SelectItem value="3">3+ {language === 'es' ? 'estrellas' : 'stars'}</SelectItem>
                <SelectItem value="4">4+ {language === 'es' ? 'estrellas' : 'stars'}</SelectItem>
                <SelectItem value="5">5 {language === 'es' ? 'estrellas' : 'stars'}</SelectItem>
              </SelectContent>
            </Select>
            {minRating > 0 && <Button onClick={handleFilter} variant="outline">{t.apply}</Button>}
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {(selectedLandlord || minRating > 0) && (
        <>
          {isLoading ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
                  <p className="text-muted-foreground">{t.loading}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Summary Stats */}
              {selectedLandlord && (
                <div className="grid md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{t.averageRating}</CardTitle>
                      <Star className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{calculateAverageRating()}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {t.outOf5Stars}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{t.totalReviews}</CardTitle>
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{ratings?.length || 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {t.communitySubmissions}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{t.landlord}</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-bold truncate">{selectedLandlord}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {t.propertyCompanyName}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Rating Distribution */}
              {selectedLandlord && ratings && ratings.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t.ratingDistribution}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const dist = getRatingDistribution();
                        const count = dist[star - 1];
                        const percentage = ratings.length > 0 ? (count / ratings.length) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-3">
                            <div className="flex items-center gap-1 w-16">
                              <span className="text-sm font-medium">{star}</span>
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            </div>
                            <div className="flex-1 h-4 bg-secondary rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-muted-foreground w-12 text-right">
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Reviews List */}
              <Card>
                <CardHeader>
                  <CardTitle>{t.communityReviews}</CardTitle>
                  <CardDescription>
                    {t.anonymousFeedback}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!displayRatings || displayRatings.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">{t.noRatingsYet}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {t.beFirstToRate}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {displayRatings.map((rating) => (
                        <div
                          key={rating.id}
                          className="p-4 rounded-lg border border-border"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= Number(rating.rating)
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {formatDistanceToNow(Number(rating.timestamp) / 1000000, { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm font-medium mb-1">{rating.landlord}</p>
                          <p className="text-sm text-foreground">{rating.comments}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}

      {/* Info Card */}
      {!selectedLandlord && minRating === 0 && (
        <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/20 dark:to-green-950/20 border-primary/20">
          <CardHeader>
            <CardTitle className="text-primary">{t.communityGuidelines}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {language === 'es' ? (
              <>
                <p>• Todas las calificaciones son anónimas para proteger la privacidad de los inquilinos</p>
                <p>• Sé honesto y constructivo en tus comentarios</p>
                <p>• Enfócate en experiencias factuales y problemas específicos</p>
                <p>• Ayuda a otros inquilinos a tomar decisiones informadas</p>
              </>
            ) : (
              <>
                <p>• All ratings are anonymous to protect tenant privacy</p>
                <p>• Be honest and constructive in your feedback</p>
                <p>• Focus on factual experiences and specific issues</p>
                <p>• Help other tenants make informed decisions</p>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
