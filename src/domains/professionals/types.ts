export type Professional = {
  id: string;
  commerce_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  category: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProfessionalWithServiceIds = Professional & {
  service_ids: string[];
};

export type ProfessionalInput = {
  name: string;
  email?: string;
  phone?: string;
  category?: string;
  service_ids?: string[];
};
