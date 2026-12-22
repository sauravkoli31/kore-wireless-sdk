## Usage

 ### Installation

 Install the SDK via npm:

 ```bash
 npm install kore-wireless-sdk
 ```

 ### Configuration

 Ensure you have your API credentials set in the `.env` file:

 ```
 KORE_CLIENT_ID=your_client_id
 KORE_CLIENT_SECRET=your_client_secret
 ```

 ### Initialization

 Initialize the KoreClient in your project:

 ```javascript
 import { KoreClient } from 'kore-wireless-sdk';
 import { configDotenv } from 'dotenv';

 configDotenv();

 const clientId = process.env.KORE_CLIENT_ID;
 const clientSecret = process.env.KORE_CLIENT_SECRET;

 const koreClient = new KoreClient(clientId, clientSecret);
 ```

 ### Example Usage

 #### Ping API

 ```javascript
 async function ping() {
   try {
     const pingResponse = await koreClient.clientApi.getPingStatus();
     console.log('Ping Response:', pingResponse);
   } catch (error) {
     console.error('Error:', error);
   }
 }

 ping();
 ```

 #### Listing Rate Plans

 ```javascript
 async function listRatePlans() {
   try {
     const ratePlans = await koreClient.wirelessApi.listRatePlans();
     console.log('Rate Plans:', ratePlans);
   } catch (error) {
     console.error('Error:', error);
   }
 }

 listRatePlans();
 ```

 ### Error Handling

 Failed requests reject with an error named `ApiError`:

 ```javascript
 try {
   // Your API call
 } catch (error) {
   if (error.name === 'ApiError') {
     // error.status is the HTTP status, error.apiCode is KORE's own error code
     console.error(`API Error: ${error.message} (Status: ${error.status}, Code: ${error.apiCode})`);
   } else {
     console.error('Unexpected Error:', error);
   }
 }
 ```

 ### Sending Commands

 `createCommand` is only retried when KORE rate limits the request (429). After a server error or
 timeout the command may still have been accepted, so check before sending it again:

 ```javascript
 const command = await koreClient.wirelessApi.createCommand({ Sim: simSid, Command: 'status' });
 const latest = await koreClient.wirelessApi.getCommandBySid(command.sid);
 console.log(latest.status);
 ```

 ### Available APIs

 | Property | API | Credentials |
 | --- | --- | --- |
 | `wirelessApi` | Programmable Wireless | Client ID and secret |
 | `superSim` | Super SIM | Client ID and secret |
 | `webhook` | Webhook secrets | Client ID and secret |
 | `clientApi` | API clients | Client ID and secret |
 | `iam` | Accounts | Client ID and secret |
 | `sms` | SMS for ConnectivityPro SIMs | Developer portal |
 | `connectivityPro` | ConnectivityPro | Developer portal |

 ### SMS and ConnectivityPro

 These two APIs use separate credentials from KORE's Developer portal: a client ID and secret, an API
 key, or both. Pass them as `developerPortal`. The other APIs work without them.

 ```javascript
 const koreClient = new KoreClient(clientId, clientSecret, {
   developerPortal: {
     clientId: process.env.KORE_DEVELOPER_CLIENT_ID,
     clientSecret: process.env.KORE_DEVELOPER_CLIENT_SECRET
   }
 });

 const subscriptions = await koreClient.connectivityPro.listSubscriptions(accountId, {
   pageIndex: 1,
   maxPageItem: 50
 });

 await koreClient.sms.sendMessage(accountId, { iccid, message: 'status' });
 ```

 Query options are camelCase. Request bodies and responses use KORE's own field names, such as
 `subscription-id`.

 ### Rate Limits and Retries

 Each API starts up to 10 requests per second and queues the rest. Up to 10 can be in progress at the
 same time, or 1 for `wirelessApi`. KORE does not publish its limits, so change these if you need to:

 ```javascript
 const koreClient = new KoreClient(clientId, clientSecret, {
   rateLimits: {
     wirelessApi: { maxConcurrent: 3 },
     superSim: { requestsPerSecond: 5 }
   }
 });
 ```

 The limits apply to one `KoreClient`, so share it within your app. Several servers using the same KORE
 account can still exceed a limit together.

 Requests are tried up to 3 times when KORE is busy or fails, waiting longer each time and at least as
 long as KORE's `Retry-After` asks. If that is over 60 seconds, the request rejects straight away and
 `error.retryAfter` is the number of seconds to wait.
