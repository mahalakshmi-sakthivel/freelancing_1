export type OrderStatus =
  | "draft"
  | "confirmed"
  | "in_progress"
  | "ready"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "Cash" | "UPI" | "Bank Transfer" | "Card" | "Other";
export type MeasurementUnit = "in" | "cm";

export interface OwnerAccessRow {
  user_id: string;
  is_active: boolean;
  display_name: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerRow {
  id: string;
  customer_code: string;
  full_name: string;
  phone: string;
  phone_normalized: string;
  alternate_phone: string | null;
  alternate_phone_normalized: string | null;
  date_of_birth: string | null;
  address: string | null;
  notes: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderRow {
  id: string;
  order_code: string;
  customer_id: string;
  garment_category: string;
  garment_type: string;
  design_description: string | null;
  order_date: string;
  delivery_date: string | null;
  status: OrderStatus;
  total_amount: number | string;
  currency: string;
  notes: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MeasurementSetRow {
  id: string;
  customer_id: string;
  order_id: string;
  version_number: number;
  garment_type: string;
  unit: MeasurementUnit;
  measurements: Record<string, number | string | null>;
  notes: string | null;
  recorded_at: string;
  created_at: string;
  created_by: string;
}

export interface PaymentRow {
  id: string;
  customer_id: string;
  order_id: string;
  amount: number | string;
  payment_date: string;
  method: PaymentMethod;
  reference: string | null;
  notes: string | null;
  idempotency_key: string | null;
  created_at: string;
  created_by: string;
}

export interface RefundRow {
  id: string;
  customer_id: string;
  order_id: string;
  payment_id: string | null;
  amount: number | string;
  refund_date: string;
  method: PaymentMethod;
  reason: string;
  reference: string | null;
  notes: string | null;
  idempotency_key: string | null;
  created_at: string;
  created_by: string;
}

export interface ActivityLogRow {
  id: string;
  actor_user_id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  summary: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface BusinessSettingsRow {
  id: number;
  business_name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  opening_hours: string;
  is_address_confirmed: boolean;
  is_phone_confirmed: boolean;
  is_email_confirmed: boolean;
  is_hours_confirmed: boolean;
  default_currency: string;
  default_measurement_unit: MeasurementUnit;
  confirmed_services: string[];
  order_status_labels: Record<OrderStatus, string>;
  updated_at: string;
}

export interface BackupRunRow {
  id: string;
  backup_type: "manual_export" | "automated_snapshot" | "offsite_sync";
  format: "csv" | "json" | "sql_encrypted";
  status: "running" | "completed" | "failed";
  storage_target: string | null;
  checksum_sha256: string | null;
  record_counts: Record<string, number>;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
  created_by: string | null;
}

export interface EnquiryRow {
  id: string;
  full_name: string;
  phone: string;
  garment_service: string;
  preferred_contact_method: "Phone" | "WhatsApp" | "Email";
  message: string;
  status: "new" | "reviewed" | "archived";
  created_at: string;
}
