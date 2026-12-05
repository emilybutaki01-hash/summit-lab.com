import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { blogService } from '../api/blog-service';
import type {
  ArticleCreatePayload,
  ArticleFilter,
  ArticleUpdatePayload,
} from '../types';

export const blogKeys = {
  all: ['blog'] as const,
  adminList: (filter: ArticleFilter) => [...blogKeys.all, 'admin', filter] as const,
  adminOne: (id: string) => [...blogKeys.all, 'admin', id] as const,
  publicList: (params: Record<string, unknown>) => [...blogKeys.all, 'public', params] as const,
  publicOne: (slug: string) => [...blogKeys.all, 'public', 'slug', slug] as const,
  publicFeatured: () => [...blogKeys.all, 'public', 'featured'] as const,
  publicRelated: (slug: string, limit: number) => [...blogKeys.all, 'public', 'related', slug, limit] as const,
};

export function useAdminArticles(filter: ArticleFilter) {
  return useQuery({
    queryKey: blogKeys.adminList(filter),
    queryFn: () => blogService.adminList(filter),
  });
}

export function useAdminArticle(id: string | undefined) {
  return useQuery({
    queryKey: blogKeys.adminOne(id ?? ''),
    queryFn: () => blogService.adminGet(id!),
    enabled: !!id,
  });
}

export function useCreateArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ArticleCreatePayload) => blogService.adminCreate(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: blogKeys.all });
      toast.success('Article created');
    },
  });
}

export function useUpdateArticle(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ArticleUpdatePayload) => blogService.adminUpdate(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: blogKeys.all });
    },
  });
}

export function useDeleteArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => blogService.adminDelete(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: blogKeys.all });
      toast.success('Article deleted');
    },
  });
}

export function useArticleAction(action: 'publish' | 'unpublish' | 'archive') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => {
      if (action === 'publish') return blogService.adminPublish(id);
      if (action === 'unpublish') return blogService.adminUnpublish(id);
      return blogService.adminArchive(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: blogKeys.all });
      toast.success(`Article ${action === 'publish' ? 'published' : action === 'unpublish' ? 'unpublished' : 'archived'}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useScheduleArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, when }: { id: string; when: string }) => blogService.adminSchedule(id, when),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: blogKeys.all });
      toast.success('Article scheduled');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function usePublicArticles(params: { page?: number; size?: number; categoryId?: string; featured?: boolean; search?: string }) {
  return useQuery({
    queryKey: blogKeys.publicList(params),
    queryFn: () => blogService.publicList(params),
  });
}

export function usePublicArticle(slug: string | undefined) {
  return useQuery({
    queryKey: blogKeys.publicOne(slug ?? ''),
    queryFn: () => blogService.publicBySlug(slug!),
    enabled: !!slug,
  });
}

export function usePublicFeatured() {
  return useQuery({
    queryKey: blogKeys.publicFeatured(),
    queryFn: () => blogService.publicFeatured(),
  });
}

export function usePublicRelated(slug: string | undefined, limit = 3) {
  return useQuery({
    queryKey: blogKeys.publicRelated(slug ?? '', limit),
    queryFn: () => blogService.publicRelated(slug!, limit),
    enabled: !!slug,
  });
}
