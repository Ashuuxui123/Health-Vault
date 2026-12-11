/**
 * React Query hooks over ./api.ts. Screens read data through these, so a save
 * anywhere refreshes Home, Records and the detail screen together.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/lib/auth';

import * as api from './api';
import type { FolderStatus, ProviderKind } from './model';

export const keys = {
  records: ['records'] as const,
  record: (id: string) => ['records', id] as const,
  providers: ['providers'] as const,
  folders: ['folders'] as const,
};

function useSignedIn() {
  return Boolean(useAuth().session);
}

export function useRecords() {
  const enabled = useSignedIn();
  return useQuery({ queryKey: keys.records, queryFn: api.listRecords, enabled });
}

export function useRecord(id: string | undefined) {
  const enabled = useSignedIn() && Boolean(id);
  return useQuery({
    queryKey: keys.record(id ?? ''),
    queryFn: () => api.getRecord(id!),
    enabled,
  });
}

export function useProviders() {
  const enabled = useSignedIn();
  return useQuery({ queryKey: keys.providers, queryFn: api.listProviders, enabled });
}

export function useFolders() {
  const enabled = useSignedIn();
  return useQuery({ queryKey: keys.folders, queryFn: api.listFolders, enabled });
}

/** Call after any change to records, so every list and detail refetches. */
export function useInvalidateRecords() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: keys.records });
}

export function useCreateProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, kind }: { name: string; kind: ProviderKind }) =>
      api.createProvider(name, kind),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.providers }),
  });
}

export function useCreateFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; status?: FolderStatus; description?: string | null }) =>
      api.createFolder(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.folders }),
  });
}

export function useUpdateRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<api.RecordInput> }) =>
      api.updateRecord(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.records }),
  });
}

export function useDeleteRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.softDeleteRecord(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.records }),
  });
}

export function useRestoreRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.restoreRecord(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.records }),
  });
}

export function useUpdateFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: { name?: string; status?: FolderStatus; description?: string | null };
    }) => api.updateFolder(id, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.folders });
      qc.invalidateQueries({ queryKey: keys.records });
    },
  });
}
