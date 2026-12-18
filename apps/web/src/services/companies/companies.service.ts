import { api } from "@/services/api/client";
import type {
  Company,
  CompanyCreatePayload,
  CompanyDocumentKind,
  CompanyUpdatePayload,
  LogoPresignResponse,
  StorageUploadResponse,
} from "@/types/api";

/** Resultado público da busca de pré-cadastros (feitos por um agente DMC). */
export type PreRegistrationMatch = {
  id: string;
  legal_name: string;
  trade_name: string | null;
  tax_id_masked: string;
  city: string | null;
  state: string | null;
};

export type PreRegistrationPrefill = {
  id: string;
  legal_name: string;
  trade_name: string | null;
  tax_id: string;
  email: string | null;
  phone: string | null;
  country: string;
  address: {
    postal_code: string | null;
    street: string | null;
    number: string | null;
    complement: string | null;
    neighborhood: string | null;
    city: string | null;
    state: string | null;
  } | null;
};

export const preRegistrationsService = {
  search(q: string, init?: { signal?: AbortSignal }) {
    return api.get<{ items: PreRegistrationMatch[] }>(
      `/companies/pre-registrations/search?q=${encodeURIComponent(q)}`,
      { skipAuthRedirect: true, signal: init?.signal },
    );
  },

  get(id: string) {
    return api.get<PreRegistrationPrefill>(`/companies/pre-registrations/${id}`, {
      skipAuthRedirect: true,
    });
  },
};

export const companiesService = {
  list(params?: { page?: number; page_size?: number }) {
    const page = params?.page ?? 1;
    const pageSize = params?.page_size ?? 50;
    return api.get<Company[]>(`/companies?page=${page}&page_size=${pageSize}`, {
      auth: true,
    });
  },

  get(id: string) {
    return api.get<Company>(`/companies/${id}`, { auth: true });
  },

  create(body: CompanyCreatePayload) {
    return api.post<Company>("/companies", body, { auth: true });
  },

  update(id: string, body: CompanyUpdatePayload) {
    return api.patch<Company>(`/companies/${id}`, body, { auth: true });
  },

  delete(id: string) {
    return api.delete<void>(`/companies/${id}`, { auth: true });
  },

  presignLogo(filename: string, contentType: string) {
    return api.post<LogoPresignResponse>(
      "/companies/logo/presign",
      { filename, content_type: contentType },
      { auth: true },
    );
  },

  async uploadLogo(file: File): Promise<{ storage_key: string; public_url: string }> {
    const formData = new FormData();
    formData.append("file", file);

    const result = await api.upload<StorageUploadResponse>(
      "/companies/logo/upload",
      formData,
      { auth: true },
    );

    return {
      storage_key: result.storage_key,
      public_url: result.public_url,
    };
  },

  uploadDocument(companyId: string, kind: CompanyDocumentKind, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return api.upload<Company>(
      `/companies/${companyId}/documents/${kind}/upload`,
      formData,
      { auth: true },
    );
  },
};
