import type {
  ActivateSimsRequest,
  ActivateSimsResponse,
  CancelEsimSwitchRequestRequest,
  CancelEsimSwitchRequestResponse,
  ChangePlanRequest,
  ChangePlanResponse,
  CreateCostCenterRequest,
  CreateCostCenterResponse,
  CreateDiagnosticRequest,
  CreateDiagnosticResponse,
  CreateEsimSwitchRequestRequest,
  CreateEsimSwitchRequestResponse,
  CreateProvisioningRequestRequest,
  CreateProvisioningRequestResponse,
  CreateRuleRequest,
  CreateRuleResponse,
  DeactivateSimsRequest,
  DeactivateSimsResponse,
  DeleteEsimProfileRequest,
  DeleteEsimProfileResponse,
  DownloadEsimProfileRequest,
  DownloadEsimProfileResponse,
  EnableEsimProfileRequest,
  EnableEsimProfileResponse,
  GetActivationProfileResponse,
  GetAlertResponse,
  GetDailySubscriptionsReportOptions,
  GetDailySubscriptionsReportResponse,
  GetDiagnosticResponse,
  GetEsimProfileStatusOptions,
  GetEsimProfileStatusResponse,
  GetEsimSwitchRequestResponse,
  GetFeatureResponse,
  GetPingStatusResponse,
  GetPlanResponse,
  GetPlanUsageOptions,
  GetPlanUsageResponse,
  GetProfileResponse,
  GetProvisioningRequestResponse,
  GetServiceTypeResponse,
  GetSubscriptionRequestResponse,
  GetSubscriptionResponse,
  GetSubscriptionUsageOptions,
  GetSubscriptionUsageResponse,
  ListAccountsOptions,
  ListAccountsResponse,
  ListActionsResponse,
  ListActivationProfilesResponse,
  ListAlertsOptions,
  ListAlertsResponse,
  ListCostCentersResponse,
  ListDiagnosticsOptions,
  ListDiagnosticsResponse,
  ListEsimSwitchRequestsOptions,
  ListEsimSwitchRequestsResponse,
  ListEventsResponse,
  ListFeaturesResponse,
  ListPlanTypesResponse,
  ListPlansResponse,
  ListProvisioningRequestsOptions,
  ListProvisioningRequestsResponse,
  ListRulesResponse,
  ListServiceTypesResponse,
  ListSessionStatusOptions,
  ListSessionStatusResponse,
  ListSessionsOptions,
  ListSessionsResponse,
  ListSubscriptionsOptions,
  ListSubscriptionsResponse,
  ReactivateSimsRequest,
  ReactivateSimsResponse,
  RetryEsimSwitchRequestRequest,
  RetryEsimSwitchRequestResponse,
  SuspendSimsRequest,
  SuspendSimsResponse,
  TerminateSimsRequest,
  TerminateSimsResponse,
  TransferSimRequest,
  TransferSimResponse,
  UpdateConnectedHardwareRequest,
  UpdateConnectedHardwareResponse,
  UpdateCostCenterRequest,
  UpdateCostCenterResponse,
  UpdateRuleRequest,
  UpdateRuleResponse,
  UpdateSubscriptionCostCenterRequest,
  UpdateSubscriptionCostCenterResponse,
  UpdateSubscriptionRequest,
  UpdateSubscriptionResponse
} from '../types/connectivityPro';
import { buildQuery, toKebabCase } from '../utils/query';
import { DeveloperPortalApi } from './developerPortalApi';

/**
 * SIMs, plans, eSIM profiles, alerts and reports in ConnectivityPro.
 * Uses the Developer portal credentials.
 */
export class ConnectivityProApi extends DeveloperPortalApi {
  protected baseURL = 'https://api.korewireless.com/connectivity';

  /**
   * Lists All Eligible Plans
   */
  async listPlans(accountId: string): Promise<ListPlansResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/plans`);
  }

  /**
   * Lists All Plan Types
   */
  async listPlanTypes(accountId: string): Promise<ListPlanTypesResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/plan-types`);
  }

  /**
   * Finds Plan by PlanId
   */
  async getPlan(accountId: string, planId: string): Promise<GetPlanResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/plans/${encodeURIComponent(planId)}`);
  }

  /**
   * Lists All Eligible Service Types
   */
  async listServiceTypes(accountId: string): Promise<ListServiceTypesResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/service-types`);
  }

  /**
   * Finds ServiceType by ServiceTypeId
   */
  async getServiceType(accountId: string, serviceTypeId: string): Promise<GetServiceTypeResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/service-types/${encodeURIComponent(serviceTypeId)}`);
  }

  /**
   * Lists All Eligible Features
   */
  async listFeatures(accountId: string): Promise<ListFeaturesResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/features`);
  }

  /**
   * Finds Feature by FeatureId
   */
  async getFeature(accountId: string, featureId: string): Promise<GetFeatureResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/features/${encodeURIComponent(featureId)}`);
  }

  /**
   * Finds Usage Records By Sim Number And Date Range
   */
  async getSubscriptionUsage(
    accountId: string,
    subscriptionId: string,
    options: GetSubscriptionUsageOptions
  ): Promise<GetSubscriptionUsageResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/subscriptions/${encodeURIComponent(subscriptionId)}/usage-records`, buildQuery(options, toKebabCase));
  }

  /**
   * Finds Usage Records By PlanId
   */
  async getPlanUsage(accountId: string, planId: string, options: GetPlanUsageOptions): Promise<GetPlanUsageResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/plans/${encodeURIComponent(planId)}/usage-records`, buildQuery(options, toKebabCase));
  }

  /**
   * Lists All Requests
   */
  async listProvisioningRequests(
    accountId: string,
    options: ListProvisioningRequestsOptions = {}
  ): Promise<ListProvisioningRequestsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/provisioning-requests`, buildQuery(options, toKebabCase));
  }

  /**
   * Create A Provisioning Request
   */
  async createProvisioningRequest(
    accountId: string,
    request: CreateProvisioningRequestRequest
  ): Promise<CreateProvisioningRequestResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/provisioning-requests`, request);
  }

  /**
   * Suspend a SIM
   */
  async suspendSims(accountId: string, request: SuspendSimsRequest): Promise<SuspendSimsResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/provisioning-requests/suspend`, request);
  }

  /**
   * Activate a SIM
   */
  async activateSims(accountId: string, request: ActivateSimsRequest): Promise<ActivateSimsResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/provisioning-requests/activate`, request);
  }

  /**
   * Deactivate a SIM
   */
  async deactivateSims(accountId: string, request: DeactivateSimsRequest): Promise<DeactivateSimsResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/provisioning-requests/deactivate`, request);
  }

  /**
   * Change Plan for a SIM
   */
  async changePlan(accountId: string, request: ChangePlanRequest): Promise<ChangePlanResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/provisioning-requests/plan-feature-change`, request);
  }

  /**
   * Reactivate a SIM
   */
  async reactivateSims(accountId: string, request: ReactivateSimsRequest): Promise<ReactivateSimsResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/provisioning-requests/reactivate`, request);
  }

  /**
   * Terminate a SIM
   */
  async terminateSims(accountId: string, request: TerminateSimsRequest): Promise<TerminateSimsResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/provisioning-requests/terminate`, request);
  }

  /**
   * Finds Request Status By ProvisioningRequestId
   */
  async getProvisioningRequest(
    accountId: string,
    provisioningRequestId: string
  ): Promise<GetProvisioningRequestResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/provisioning-requests/${encodeURIComponent(provisioningRequestId)}`);
  }

  /**
   * Lists All Subscription Details
   */
  async listSubscriptions(accountId: string, options: ListSubscriptionsOptions): Promise<ListSubscriptionsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/subscriptions`, buildQuery(options, toKebabCase));
  }

  /**
   * Update Subscription Details
   */
  async updateSubscription(
    accountId: string,
    request: UpdateSubscriptionRequest
  ): Promise<UpdateSubscriptionResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/subscription-requests`, request);
  }

  /**
   * Update Connected Hardware Details
   */
  async updateConnectedHardware(
    accountId: string,
    request: UpdateConnectedHardwareRequest
  ): Promise<UpdateConnectedHardwareResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/subscription-requests/connected-hardware`, request);
  }

  /**
   * Transfer a SIM
   */
  async transferSim(accountId: string, request: TransferSimRequest): Promise<TransferSimResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/subscription-requests/sim-transfer`, request);
  }

  /**
   * Finds Subscription Details For Given SubscriptionId
   */
  async getSubscription(accountId: string, subscriptionId: string): Promise<GetSubscriptionResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/subscriptions/${encodeURIComponent(subscriptionId)}`);
  }

  /**
   * Finds Subscription Request For Given ID
   */
  async getSubscriptionRequest(
    accountId: string,
    subscriptionRequestId: string
  ): Promise<GetSubscriptionRequestResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/subscription-requests/${encodeURIComponent(subscriptionRequestId)}`);
  }

  /**
   * Update Subscription Cost Center
   */
  async updateSubscriptionCostCenter(
    accountId: string,
    request: UpdateSubscriptionCostCenterRequest
  ): Promise<UpdateSubscriptionCostCenterResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/subscription-requests/cost-center`, request);
  }

  /**
   * Finds Profile Details By ProfileId
   */
  async getProfile(accountId: string, profileId: string): Promise<GetProfileResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/profiles/${encodeURIComponent(profileId)}`);
  }

  /**
   * Get All Accounts
   */
  async listAccounts(options: ListAccountsOptions): Promise<ListAccountsResponse> {
    return this.get('/accounts', buildQuery(options, toKebabCase));
  }

  /**
   * Lists All Activation Profiles
   */
  async listActivationProfiles(accountId: string): Promise<ListActivationProfilesResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/activation-profiles`);
  }

  /**
   * Finds Activation Profile by Activation Profile Id
   */
  async getActivationProfile(accountId: string, activationProfileId: string): Promise<GetActivationProfileResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/activation-profiles/${encodeURIComponent(activationProfileId)}`);
  }

  /**
   * Lists All Cost Centers
   */
  async listCostCenters(accountId: string): Promise<ListCostCentersResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/cost-centers`);
  }

  /**
   * Create Cost Center
   */
  async createCostCenter(accountId: string, request: CreateCostCenterRequest): Promise<CreateCostCenterResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/cost-centers`, request);
  }

  /**
   * Update Cost Center
   */
  async updateCostCenter(accountId: string, request: UpdateCostCenterRequest): Promise<UpdateCostCenterResponse> {
    return this.send('PUT', `/accounts/${encodeURIComponent(accountId)}/cost-centers`, request);
  }

  /**
   * Get Online Connection Status
   */
  async getPingStatus(): Promise<GetPingStatusResponse> {
    return this.get('/ping');
  }

  /**
   * Lists All Events
   */
  async listEvents(accountId: string): Promise<ListEventsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/events`);
  }

  /**
   * Lists All Rules
   */
  async listRules(accountId: string): Promise<ListRulesResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/rules`);
  }

  /**
   * Add A New Rule
   */
  async createRule(accountId: string, request: CreateRuleRequest): Promise<CreateRuleResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/rules`, request);
  }

  /**
   * Update An Existing Rule
   */
  async updateRule(accountId: string, ruleId: string, request: UpdateRuleRequest): Promise<UpdateRuleResponse> {
    return this.send('PUT', `/accounts/${encodeURIComponent(accountId)}/rules/${encodeURIComponent(ruleId)}`, request);
  }

  /**
   * Lists All Alert History
   */
  async listAlerts(accountId: string, options: ListAlertsOptions = {}): Promise<ListAlertsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/alerts`, buildQuery(options, toKebabCase));
  }

  /**
   * Lists Alert History By ID
   */
  async getAlert(accountId: string, alertId: string): Promise<GetAlertResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/alerts/${encodeURIComponent(alertId)}`);
  }

  /**
   * Lists All Actions
   */
  async listActions(accountId: string): Promise<ListActionsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/actions`);
  }

  /**
   * Finds Switch Request By eSIM Profile Switch Request ID
   */
  async getEsimSwitchRequest(
    accountId: string,
    esimProfileSwitchRequestId: string
  ): Promise<GetEsimSwitchRequestResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/esim-profile-switch-requests/${encodeURIComponent(esimProfileSwitchRequestId)}`);
  }

  /**
   * Lists All Switch Requests
   */
  async listEsimSwitchRequests(
    accountId: string,
    options: ListEsimSwitchRequestsOptions = {}
  ): Promise<ListEsimSwitchRequestsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/esim-profile-switch-requests`, buildQuery(options, toKebabCase));
  }

  /**
   * Create A Switch Request
   */
  async createEsimSwitchRequest(
    accountId: string,
    request: CreateEsimSwitchRequestRequest
  ): Promise<CreateEsimSwitchRequestResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/esim-profile-switch-requests`, request);
  }

  /**
   * Retry Switch Request
   */
  async retryEsimSwitchRequest(
    accountId: string,
    request: RetryEsimSwitchRequestRequest
  ): Promise<RetryEsimSwitchRequestResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/esim-profile-switch-requests/retry`, request);
  }

  /**
   * Get Session Details
   */
  async listSessions(accountId: string, options: ListSessionsOptions): Promise<ListSessionsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/sessions`, buildQuery(options, toKebabCase));
  }

  /**
   * Get Session Status
   */
  async listSessionStatus(accountId: string, options: ListSessionStatusOptions): Promise<ListSessionStatusResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/in-session`, buildQuery(options, toKebabCase));
  }

  /**
   * Create An Enable Profile Request
   */
  async enableEsimProfile(accountId: string, request: EnableEsimProfileRequest): Promise<EnableEsimProfileResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/esim-profile-enable-requests`, request);
  }

  /**
   * Create A Download Profile Request
   */
  async downloadEsimProfile(
    accountId: string,
    request: DownloadEsimProfileRequest
  ): Promise<DownloadEsimProfileResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/esim-profile-download-requests`, request);
  }

  /**
   * Create A Delete Profile Request
   */
  async deleteEsimProfile(accountId: string, request: DeleteEsimProfileRequest): Promise<DeleteEsimProfileResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/esim-profile-delete-requests`, request);
  }

  /**
   * Cancel Switch Request
   */
  async cancelEsimSwitchRequest(
    accountId: string,
    request: CancelEsimSwitchRequestRequest
  ): Promise<CancelEsimSwitchRequestResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/esim-profile-switch-requests/cancel`, request);
  }

  /**
   * Get eSIM profile status
   */
  async getEsimProfileStatus(options: GetEsimProfileStatusOptions = {}): Promise<GetEsimProfileStatusResponse> {
    return this.get('/esim/profile-status', buildQuery(options, toKebabCase));
  }

  /**
   * Lists All Requests
   */
  async listDiagnostics(accountId: string, options: ListDiagnosticsOptions = {}): Promise<ListDiagnosticsResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/diagnostics`, buildQuery(options, toKebabCase));
  }

  /**
   * Create A Diagnostic Request
   */
  async createDiagnostic(accountId: string, request: CreateDiagnosticRequest): Promise<CreateDiagnosticResponse> {
    return this.send('POST', `/accounts/${encodeURIComponent(accountId)}/diagnostics`, request);
  }

  /**
   * Finds Request Status By Diagnostics Request Id
   */
  async getDiagnostic(accountId: string, diagnosticsRequestId: string): Promise<GetDiagnosticResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/diagnostics/${encodeURIComponent(diagnosticsRequestId)}`);
  }

  /**
   * Get The Scheduled Report Details
   */
  async getDailySubscriptionsReport(
    accountId: string,
    options: GetDailySubscriptionsReportOptions = {}
  ): Promise<GetDailySubscriptionsReportResponse> {
    return this.get(`/accounts/${encodeURIComponent(accountId)}/scheduled-reports/daily-subscriptions`, buildQuery(options, toKebabCase));
  }
}
