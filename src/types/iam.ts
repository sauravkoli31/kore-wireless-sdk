export interface IamAccount {
  id: string;
  parent_id: string | null;
  friendly_name: string;
  status: 'ACTIVE' | 'PENDING' | 'DEACTIVATED' | 'SUSPENDED';
  date_created: string;
}

export interface CreateAccountRequest {
  friendly_name: string;
  description?: string;
}

export interface PlatformMapping {
  id: string;
  legacy_account_id: string;
  platform: 'twilio';
}
