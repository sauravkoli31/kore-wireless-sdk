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
