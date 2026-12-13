# AWS Serverless WebSocket Chat

A real-time chat built and deployed on AWS on 13 December 2026, following the
hands-on tutorial ["How to build a chat using Lambda + WebSocket + API Gateway? (nodejs)"](https://www.youtube.com/watch?v=BcWD-M2PJ-8)
by BiteSize Academy.

## Architecture

- **AWS Lambda** (Node.js) — `chat-api-handler`, the chat backend
- **Amazon API Gateway WebSocket API** — `socket-api`, stage `production`,
  route selection `$request.body.action`
- Routes: `$connect`, `$disconnect`, `$default`, `setName`, `sendPublic`,
  `sendPrivate` — all Lambda-proxy integrated
- **IAM** execution role for Lambda with `AmazonAPIGatewayInvokeFullAccess`
- Chat page hosted on **Amazon S3** static website hosting during testing
- Members kept in an in-memory list (`NAMES_DB`), as in the tutorial — no
  DynamoDB yet

## Verified live

Tested end to end on 13 Dec 2026: connecting, joining with a name
(`setName` returned the members list and a join message), and broadcasting a
public message (`sendPublic`).

One real debugging lesson: the Lambda handlers must return
`{ statusCode: 200 }` — returning `{}` made API Gateway reject the
`$connect` handshake (close code 1006).

The deployed Lambda uses the bundled AWS SDK v3 client, since modern Node
runtimes no longer bundle aws-sdk v2 as the 2021 tutorial assumed. Exact
deployed code is in `deployed-lambda/index.js`.

## Status

After testing, all AWS resources (API Gateway, Lambda, S3 bucket, IAM role,
log group) were deleted to keep costs at zero. There is no live demo — the
endpoints in the code are placeholders (`YOUR_API_ID`).

## Run it yourself

1. Create the Lambda from `deployed-lambda/index.js` (handler `index.handler`)
   and set its `ENDPOINT` to your API Gateway connection URL.
2. Create a WebSocket API with the routes above, integrated with the Lambda,
   and deploy stage `production`.
3. Put your WebSocket URL in `client/src/App.tsx`, then:

```bash
cd client
npm install
npm run dev
```

Open it in two browser windows with different names to chat. Or test with
wscat:

```bash
npm install -g wscat
wscat -c wss://YOUR_API_ID.execute-api.us-east-1.amazonaws.com/production
{"action":"setName","name":"Harshal"}
{"action":"sendPublic","message":"hello everyone"}
{"action":"sendPrivate","to":"Bob","message":"hi privately"}
```

## Next step

Rebuild with DynamoDB for connection management instead of an in-memory list.

## Credits

Client and server starter code are from the tutorial author's repositories
(github.com/alexkrkn/lambda-websocket-client and
github.com/alexkrkn/lambda-websocket-server); their LICENSE files are kept in
`client/` and `server/`.
