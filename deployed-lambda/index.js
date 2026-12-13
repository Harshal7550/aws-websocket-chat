const { ApiGatewayManagementApiClient, PostToConnectionCommand } = require("@aws-sdk/client-apigatewaymanagementapi");

const NAMES_DB = {};
const ENDPOINT = "YOUR_API_ID.execute-api.us-east-1.amazonaws.com/production";

let client;
function getClient() {
  if (!client) {
    client = new ApiGatewayManagementApiClient({ endpoint: `https://${ENDPOINT}` });
  }
  return client;
}

async function sendToOne(id, body) {
  try {
    await getClient().send(new PostToConnectionCommand({
      ConnectionId: id,
      Data: Buffer.from(JSON.stringify(body)),
    }));
  } catch (err) {
    console.log("sendToOne error", id, err);
  }
}

async function sendToAll(ids, body) {
  await Promise.all(ids.map((i) => sendToOne(i, body)));
}

exports.handler = async (event) => {
  const routeKey = event.requestContext.routeKey;
  const connectionId = event.requestContext.connectionId;
  let payload = {};
  try { payload = JSON.parse(event.body || "{}"); } catch (e) { payload = {}; }

  if (routeKey === "$connect") {
    return { statusCode: 200 };
  }

  if (routeKey === "setName") {
    NAMES_DB[connectionId] = payload.name;
    const ids = Object.keys(NAMES_DB);
    await sendToAll(ids, { members: Object.values(NAMES_DB) });
    await sendToAll(ids, { systemMessage: `${payload.name} has joined the chat` });
    return { statusCode: 200 };
  }

  if (routeKey === "sendPublic") {
    const ids = Object.keys(NAMES_DB);
    await sendToAll(ids, { publicMessage: `${NAMES_DB[connectionId]}: ${payload.message}` });
    return { statusCode: 200 };
  }

  if (routeKey === "sendPrivate") {
    const targetId = Object.keys(NAMES_DB).find((id) => NAMES_DB[id] === payload.to);
    if (targetId) {
      await sendToOne(targetId, { privateMessage: `${NAMES_DB[connectionId]}: ${payload.message}` });
    }
    return { statusCode: 200 };
  }

  if (routeKey === "$disconnect") {
    const name = NAMES_DB[connectionId];
    delete NAMES_DB[connectionId];
    const ids = Object.keys(NAMES_DB);
    if (ids.length > 0) {
      await sendToAll(ids, { systemMessage: `${name} has left the chat` });
      await sendToAll(ids, { members: Object.values(NAMES_DB) });
    }
    return { statusCode: 200 };
  }

  return { statusCode: 200 };
};
