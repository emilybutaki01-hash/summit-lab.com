import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { blogService } from '../api/blog-service';
import type { CategoryPayload } from '../types';

export const taxonomyKeys = {
  all: ['blog-taxonomy'] as const,
  adminCategories: () => [...taxonomyKeys.all, 'admin', 'categories'] as const,
  publicCategories: () => [...taxonomyKeys.all, 'public', 'categories'] as const,
};

export function useAdminCategories() {
  return useQuery({ queryKey: taxonomyKeys.adminCategories(), queryFn: blogService.adminListCategories });
}

export function usePublicCategories() {
  return useQuery({ queryKey: taxonomyKeys.publicCategories(), queryFn: blogService.publicCategories });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CategoryPayload) => blogService.adminCreateCategory(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: taxonomyKeys.all });
      toast.success('Category created');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

