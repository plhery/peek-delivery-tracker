import type { CodeLanguage } from '../Code';

/** The languages the samples are written in, curl in the docs alone. */
export const LANGUAGES = [
  { value: 'curl', label: 'curl' }, { value: 'node', label: 'Node' }, { value: 'php', label: 'PHP' }, { value: 'python', label: 'Python' },
] as const;
export type Language = (typeof LANGUAGES)[number]['value'];

export const SERVER_LANGUAGES = LANGUAGES.filter(({ value }) => value !== 'curl');

/** How a language's code is painted. */
export const PAINT: Readonly<Record<Language, CodeLanguage>> = { curl: 'shell', node: 'js', php: 'php', python: 'python' };

export type Samples = Readonly<Record<Language, string>>;

/** The parcel every page on the API speaks of. */
export const SAMPLE_NUMBER = '1234567899';
export const SAMPLE_REFERENCE = 'order-1042';

/** Sends a parcel: `fields` beside the number, as a shop writes them. `api` is where the API is called. */
export function sendSamples(api: string, fields: Readonly<Record<string, string>> = { number: SAMPLE_NUMBER, reference: SAMPLE_REFERENCE }): Samples {
  const rows = (row: (name: string, value: string) => string) => Object.entries(fields).map(([name, value]) => row(name, value)).join('\n');
  const json = rows((name, value) => `"${name}": "${value}"`).replaceAll('\n', ',\n    ');
  return {
    curl: `curl ${api}/parcels \\
  -H "Authorization: Bearer $PEEK_KEY" \\
  --json '${json.includes('\n') ? `{\n    ${json}\n  }` : `{ ${json} }`}'`,
    node: `await fetch('${api}/parcels', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${process.env.PEEK_KEY}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
${rows((name, value) => `    ${name}: '${value}',`)}
  }),
});`,
    php: `$http = new GuzzleHttp\\Client();

$http->post('${api}/parcels', [
  'headers' => [
    'Authorization' => 'Bearer ' . getenv('PEEK_KEY'),
  ],
  'json' => [
${rows((name, value) => `    '${name}' => '${value}',`)}
  ],
]);`,
    python: `import os, requests

requests.post(
    '${api}/parcels',
    headers={'Authorization': f'Bearer {os.environ["PEEK_KEY"]}'},
    json={
${rows((name, value) => `        '${name}': '${value}',`)}
    },
)`,
  };
}

/** Takes a call from Peek: the body as it came, its signature checked, and a quick answer. */
export const HEAR_SAMPLES: Samples = {
  curl: `# the same with any web framework:
# 1. check the webhook-signature header
# 2. answer 204, or any other 2xx
# 3. then do the slow things`,
  node: `import express from 'express';
import { Webhook } from 'standardwebhooks';

const app = express();
const peek = new Webhook(process.env.PEEK_SECRET);
const body = express.raw({ type: 'application/json' });

app.post('/peek', body, (req, res) => {
  const { data } = peek.verify(req.body, req.headers);

  orders.update(data.reference, data.status);
  res.sendStatus(204);
});`,
  php: `use StandardWebhooks\\Webhook;

$peek = new Webhook(getenv('PEEK_SECRET'));
$call = $peek->verify(
  file_get_contents('php://input'),
  array_change_key_case(getallheaders()),
);

$parcel = $call['data'];
$orders->update($parcel['reference'], $parcel['status']);
http_response_code(204);`,
  python: `import os
from flask import Flask, request
from standardwebhooks import Webhook

app = Flask(__name__)
peek = Webhook(os.environ['PEEK_SECRET'])

@app.post('/peek')
def peek_calls():
    call = peek.verify(request.data, request.headers)
    parcel = call['data']

    orders.update(parcel['reference'], parcel['status'])
    return '', 204`,
};

/** Asks for the parcels of an order. */
export function askSamples(api: string): Samples {
  return {
    curl: `curl -G ${api}/parcels \\
  -H "Authorization: Bearer $PEEK_KEY" \\
  -d reference=${SAMPLE_REFERENCE}`,
    node: `const url = '${api}/parcels';

const answer = await fetch(\`\${url}?reference=${SAMPLE_REFERENCE}\`, {
  headers: { Authorization: \`Bearer \${process.env.PEEK_KEY}\` },
});
const { parcels } = await answer.json();`,
    php: `$http = new GuzzleHttp\\Client();

$answer = $http->get('${api}/parcels', [
  'headers' => [
    'Authorization' => 'Bearer ' . getenv('PEEK_KEY'),
  ],
  'query' => ['reference' => '${SAMPLE_REFERENCE}'],
]);
$parcels = json_decode($answer->getBody(), true)['parcels'];`,
    python: `import os, requests

answer = requests.get(
    '${api}/parcels',
    headers={'Authorization': f'Bearer {os.environ["PEEK_KEY"]}'},
    params={'reference': '${SAMPLE_REFERENCE}'},
)
parcels = answer.json()['parcels']`,
  };
}

/** Drops a parcel before its time. */
export function deleteSamples(api: string, id: string): Samples {
  return {
    curl: `curl -X DELETE ${api}/parcels/${id} \\
  -H "Authorization: Bearer $PEEK_KEY"`,
    node: `await fetch('${api}/parcels/${id}', {
  method: 'DELETE',
  headers: { Authorization: \`Bearer \${process.env.PEEK_KEY}\` },
});`,
    php: `$http = new GuzzleHttp\\Client();

$http->delete('${api}/parcels/${id}', [
  'headers' => [
    'Authorization' => 'Bearer ' . getenv('PEEK_KEY'),
  ],
]);`,
    python: `import os, requests

requests.delete(
    '${api}/parcels/${id}',
    headers={'Authorization': f'Bearer {os.environ["PEEK_KEY"]}'},
)`,
  };
}
