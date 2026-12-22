export interface ApiClient {
  client_id: string;
  account_id: string;
  name: string;
  client_owner: string;
  client_type: 'admin' | 'standard';
  locked: boolean;
  date_created: string;
}

export interface ClientList {
  clients: ApiClient[];
  meta: {
    count: number;
    page_number: number;
    page_size: number;
    previous_page_url?: string;
    next_page_url?: string;
  };
}

export interface ListClientsOptions {
  pageSize?: number;
  pageNumber?: number;
  clientType?: 'admin' | 'standard';
}

export interface CreateClientRequest {
  name: string;
  locked: boolean;
  scopes: {
    products: ('SuperSIM' | 'ProgrammableWireless')[];
  };
  /** Child account to create the client in */
  account_id?: string;
}

export interface CreatedClient extends ApiClient {
  message: string;
  /** Store this safely */
  client_secret: string;
}
