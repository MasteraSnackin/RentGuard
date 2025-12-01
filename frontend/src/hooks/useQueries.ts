import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Issue, Communication, LegalResource, LandlordRating, IssueCategory, SeverityLevel, Evidence, IssueStatus, Notification } from '../backend';
import { ExternalBlob } from '../backend';
import { toast } from 'sonner';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

export function useSetLanguagePreference() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (language: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.setLanguagePreference(language);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update language: ${error.message}`);
    },
  });
}

// Issue Queries
export function useGetMyIssues() {
  const { actor, isFetching } = useActor();

  return useQuery<Issue[]>({
    queryKey: ['myIssues'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyIssues();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetActiveCases() {
  const { actor, isFetching } = useActor();

  return useQuery<Issue[]>({
    queryKey: ['activeCases'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveCases();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetIssueById(id: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Issue | null>({
    queryKey: ['issue', id],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getIssueById(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useCreateIssue() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      title: string;
      description: string;
      category: IssueCategory;
      severity: SeverityLevel;
      location: string | null;
      media: Evidence[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createIssue(
        params.title,
        params.description,
        params.category,
        params.severity,
        params.location,
        params.media
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myIssues'] });
      queryClient.invalidateQueries({ queryKey: ['activeCases'] });
      toast.success('Issue documented successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create issue: ${error.message}`);
    },
  });
}

export function useUpdateIssueStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; status: IssueStatus }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateIssueStatus(params.id, params.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myIssues'] });
      queryClient.invalidateQueries({ queryKey: ['activeCases'] });
      queryClient.invalidateQueries({ queryKey: ['issue'] });
      toast.success('Issue status updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });
}

// Communication Queries
export function useGetMyCommunications() {
  const { actor, isFetching } = useActor();

  return useQuery<Communication[]>({
    queryKey: ['myCommunications'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyCommunications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLogCommunication() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      landlord: string;
      summary: string;
      status: string;
      evidence: ExternalBlob[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.logCommunication(
        params.landlord,
        params.summary,
        params.status,
        params.evidence
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myCommunications'] });
      toast.success('Communication logged successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to log communication: ${error.message}`);
    },
  });
}

// Legal Resources Queries
export function useGetLegalResourcesByJurisdiction(jurisdiction: string) {
  const { actor, isFetching } = useActor();

  return useQuery<LegalResource[]>({
    queryKey: ['legalResources', jurisdiction],
    queryFn: async () => {
      if (!actor || !jurisdiction) return [];
      return actor.getLegalResourcesByJurisdiction(jurisdiction);
    },
    enabled: !!actor && !isFetching && !!jurisdiction,
  });
}

export function useSearchLegalResources(searchTerm: string) {
  const { actor, isFetching } = useActor();

  return useQuery<LegalResource[]>({
    queryKey: ['searchLegalResources', searchTerm],
    queryFn: async () => {
      if (!actor || !searchTerm) return [];
      return actor.searchLegalResources(searchTerm);
    },
    enabled: !!actor && !isFetching && !!searchTerm,
  });
}

// Landlord Rating Queries
export function useGetLandlordRatings(landlord: string) {
  const { actor, isFetching } = useActor();

  return useQuery<LandlordRating[]>({
    queryKey: ['landlordRatings', landlord],
    queryFn: async () => {
      if (!actor || !landlord) return [];
      return actor.getLandlordRatings(landlord);
    },
    enabled: !!actor && !isFetching && !!landlord,
  });
}

export function useSearchLandlords(searchTerm: string) {
  const { actor, isFetching } = useActor();

  return useQuery<LandlordRating[]>({
    queryKey: ['searchLandlords', searchTerm],
    queryFn: async () => {
      if (!actor || !searchTerm) return [];
      return actor.searchLandlords(searchTerm);
    },
    enabled: !!actor && !isFetching && !!searchTerm,
  });
}

export function useFilterLandlordsByRating(minRating: number) {
  const { actor, isFetching } = useActor();

  return useQuery<LandlordRating[]>({
    queryKey: ['filterLandlords', minRating],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterLandlordsByRating(BigInt(minRating));
    },
    enabled: !!actor && !isFetching && minRating > 0,
  });
}

export function useSubmitLandlordRating() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      landlord: string;
      rating: bigint;
      comments: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitLandlordRating(
        params.landlord,
        params.rating,
        params.comments
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['landlordRatings'] });
      queryClient.invalidateQueries({ queryKey: ['searchLandlords'] });
      queryClient.invalidateQueries({ queryKey: ['filterLandlords'] });
      toast.success('Rating submitted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to submit rating: ${error.message}`);
    },
  });
}

// Notification Queries
export function useGetMyNotifications() {
  const { actor, isFetching } = useActor();

  return useQuery<Notification[]>({
    queryKey: ['myNotifications'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyNotifications();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useMarkNotificationAsRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.markNotificationAsRead(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myNotifications'] });
    },
    onError: (error: Error) => {
      console.error('Failed to mark notification as read:', error);
    },
  });
}

export function useCreateNotification() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { message: string; type: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createNotification(params.message, params.type);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myNotifications'] });
    },
    onError: (error: Error) => {
      console.error('Failed to create notification:', error);
    },
  });
}
