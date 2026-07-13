export type Commerce = {
  id: string;
  owner_user_id: string;
  name: string;
  slug: string;
  contact_email: string | null;
  contact_phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  logo_url: string | null;
  brand_color: string | null;
  notify_email: boolean;
  notify_sms: boolean;
  created_at: string;
  updated_at: string;
};

export type CommerceInput = {
  name: string;
};

export type ProfileInput = {
  name: string;
};

export type ContactInput = {
  contact_email: string;
  contact_phone: string;
  website: string;
};

export type LocationInput = {
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

export type BrandingInput = {
  logo_url: string;
  brand_color: string;
};

export type NotificationsInput = {
  notify_email: boolean;
  notify_sms: boolean;
};
