// Runs a command while a protected Vercel preview answers at localhost:4280.
//
//   PREVIEW_URL=https://... node .github/scripts/withPreview.mjs <command>
//
// Vercel lets a request past Deployment Protection when it carries an identity
// token from this repository's GitHub Actions. This proxy adds the token. If
// the tests or the audit added it, third-party hosts and the uploaded
// Lighthouse reports would get it too.
import { spawn } from "node:child_process";
import http from "node:http";
import https from "node:https";

const port = 4280;
const preview = new URL(process.env.PREVIEW_URL);
const [command, ...args] = process.argv.slice(2);

const fetchToken = async () => {
  const response = await fetch(process.env.ACTIONS_ID_TOKEN_REQUEST_URL, {
    headers: {
      Authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}`,
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub gave no identity token: HTTP ${response.status}`);
  }
  const { value } = await response.json();
  const { exp } = JSON.parse(Buffer.from(value.split(".")[1], "base64url"));
  return { value, expiresAt: exp * 1000 };
};

// GitHub's tokens expire after a few minutes, and a test run can take longer.
let token = { expiresAt: 0 };
const identityToken = async () => {
  if (Date.now() > token.expiresAt - 60_000) token = await fetchToken();
  return token.value;
};

const forward = async (request, response) => {
  const upstream = https.request({
    hostname: preview.hostname,
    port: preview.port,
    path: request.url,
    method: request.method,
    headers: {
      ...request.headers,
      host: preview.host,
      "x-vercel-trusted-oidc-idp-token": await identityToken(),
    },
  });
  upstream.on("response", (answer) => {
    response.writeHead(answer.statusCode, answer.headers);
    answer.pipe(response);
  });
  upstream.on("error", (error) => fail(response, error));
  request.pipe(upstream);
};

const fail = (response, error) => {
  console.error(`Preview proxy: ${error.message}`);
  if (response.headersSent) response.destroy();
  else response.writeHead(502).end(error.message);
};

const server = http.createServer((request, response) => {
  forward(request, response).catch((error) => fail(response, error));
});
await new Promise((resolve) => server.listen(port, "localhost", resolve));

const home = await fetch(`http://localhost:${port}/`, { redirect: "manual" });
if (!home.ok) {
  const location = home.headers.get("location") ?? "";
  console.error(
    location.startsWith("https://vercel.com/sso-api")
      ? "Vercel asked for a sign-in. In the Vercel project, Settings > Deployment Protection > Trusted Sources must list this repository's GitHub Actions for the Preview environment."
      : `The preview's homepage answered HTTP ${home.status} ${location}`,
  );
  process.exit(1);
}

spawn(command, args, { stdio: "inherit" }).on("exit", (code) =>
  process.exit(code ?? 1),
);
