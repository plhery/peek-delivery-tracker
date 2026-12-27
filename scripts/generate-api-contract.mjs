import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { CARRIER_CATALOG, RECIPIENT_ACTIONS, STAGES } from 'universal-parcel-scraper';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contractPath = path.join(root, 'contracts', 'openapi.json');
const typesPath = path.join(root, 'src', 'generated', 'apiContract.ts');
const swiftPath = path.join(root, 'ios', 'PeekDeliveryTracker', 'GeneratedAPIContract.swift');
const kotlinPath = path.join(root, 'android', 'core', 'src', 'main', 'kotlin', 'com', 'plhery', 'peekdeliverytracker',
  'core', 'api', 'GeneratedApiContract.kt');

// Written from another release than the locked one, the carrier catalog would change unseen.
const lockedScraper = JSON.parse(await readFile(path.join(root, 'package-lock.json'), 'utf8'))
  .packages?.['node_modules/universal-parcel-scraper']?.version;
const installedScraper = JSON.parse(
  await readFile(path.join(root, 'node_modules', 'universal-parcel-scraper', 'package.json'), 'utf8'),
).version;
if (!process.argv.includes('--check') && installedScraper !== lockedScraper) {
  throw new Error(`universal-parcel-scraper ${installedScraper} is installed, but package-lock.json locks ${lockedScraper}. `
    + 'Run npm ci, then npm run contract:generate.');
}

const contractSource = await readFile(contractPath, 'utf8');
const contract = JSON.parse(contractSource);
const schemas = contract.components?.schemas;

if (contract.openapi !== '3.1.0' || !schemas || !contract['x-carriers']) {
  throw new Error(
    'contracts/openapi.json must be an OpenAPI 3.1 document with schemas and x-carriers',
  );
}
if (!Array.isArray(schemas.CarrierId?.enum)) throw new Error('CarrierId must define an enum');

// What the contract says today. The merge below only uses it to keep the
// existing carrier and key order, so the diff stays about real changes.
const publishedCarriers = contract['x-carriers'];
const publishedCarrierIds = schemas.CarrierId.enum;

// The scraper validates its catalog. The app publishes client-facing capabilities.
const contractKeyOrder = ['displayName', 'displayNames', 'aliases', 'countries', 'color',
  'selectable', 'timezone', 'tracking', 'trackingUrlTemplate',
  'trackingSiteName', 'linkRules', 'detectionRules'];

// The API names a carrier's postcode input as the app stores it; the scraper calls it `postcode`.
const contractField = (field) => (field === 'postcode' ? 'dpdPostcode' : field);
// The scraper's input fields a parcel is sent with one by one (src/lib/carriers.ts). A carrier that needs a house number
// beside the postcode (trans-o-flex) keeps only its link here, as part of an address finds nothing; the two are apart, as
// the fields of the `deliveryAddress` its link is built from (`addressRequirements`).
const APP_INPUT_FIELDS = new Set(['trackingUrl', 'postcode', 'phoneDigits']);
const ADDRESS_FIELDS = new Set(['postcode', 'houseNumber']);
const askableRequirements = (requirements) => (requirements.some(({ field }) => !APP_INPUT_FIELDS.has(field))
  ? requirements.filter(({ field }) => field === 'trackingUrl') : requirements);
const addressRequirements = (requirements) => (requirements.some(({ field }) => field === 'houseNumber')
  ? requirements.filter(({ field }) => ADDRESS_FIELDS.has(field)) : []);

/** Leaves out what only the scraper uses: the page its canary probes, refresh pacing, clocks and browsers. */
function contractEntry(carrier) {
  const named = (requirements) => requirements.map((requirement) => ({ ...requirement, field: contractField(requirement.field) }));
  const tracking = Object.fromEntries(Object.entries(carrier.tracking)
    .filter(([key]) => !['refresh', 'localClocks', 'dateOnlyScans', 'browser'].includes(key))
    .flatMap(([key, value]) => {
      if (key === 'pickupInput') return [[key, named([value])[0]]];
      if (key !== 'requirements') return [[key, value]];
      const address = addressRequirements(value);
      return [[key, named(askableRequirements(value))], ...address.length ? [['addressRequirements', named(address)]] : []];
    }));
  const entry = { ...carrier, tracking };
  delete entry.canaryUrl;
  return entry;
}

function orderedContractEntry(entry, current) {
  const order = [...Object.keys(current ?? {}), ...contractKeyOrder, ...Object.keys(entry)];
  const ordered = {};
  for (const key of order) {
    if (key in entry && !(key in ordered)) ordered[key] = entry[key];
  }
  return ordered;
}

/** Keeps the order the contract already uses; new carriers are appended. */
function orderedCarrierIds(ids, current) {
  const known = new Set(ids);
  const kept = current.filter((id) => known.has(id));
  const seen = new Set(kept);
  return [...kept, ...ids.filter((id) => !seen.has(id))];
}

function mergeContractCarriers(documents) {
  const entries = new Map(Object.entries(documents).map(([id, carrier]) => [id, contractEntry(carrier)]));
  const merged = {};
  for (const id of orderedCarrierIds([...entries.keys()], Object.keys(publishedCarriers))) {
    merged[id] = orderedContractEntry(entries.get(id), publishedCarriers[id]);
  }
  return merged;
}

// ---------------------------------------------------------------------------
// x-carriers -> contracts/openapi.json (textual splice, see the header comment)
// ---------------------------------------------------------------------------

/** End index of the JSON object or array starting at `start`. */
function endOfJsonValue(source, start) {
  const opening = source[start];
  const closing = opening === '{' ? '}' : opening === '[' ? ']' : null;
  if (!closing) throw new Error('Only object and array members can be spliced into the contract');
  let depth = 0;
  let inString = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (inString) {
      if (character === '\\') index += 1;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === opening) depth += 1;
    else if (character === closing) {
      depth -= 1;
      if (depth === 0) return index + 1;
    }
  }
  throw new Error('contracts/openapi.json ends inside a value');
}

/** Start index of the value of `"<key>": ` written at exactly `indent` spaces. */
function memberValueStart(source, indent, key, from = 0, to = source.length) {
  const marker = `\n${' '.repeat(indent)}${JSON.stringify(key)}: `;
  const region = source.slice(from, to);
  const found = region.indexOf(marker);
  if (found === -1) {
    throw new Error(`contracts/openapi.json has no ${key} member indented by ${indent} spaces`);
  }
  if (region.indexOf(marker, found + 1) !== -1) {
    throw new Error(`contracts/openapi.json has several ${key} members indented by ${indent} spaces`);
  }
  return from + found + marker.length;
}

function renderContractMember(value, indent) {
  return JSON.stringify(value, null, 2).split('\n').join(`\n${' '.repeat(indent)}`);
}

function replaceContractMember(source, start, value, indent) {
  return source.slice(0, start) + renderContractMember(value, indent) + source.slice(endOfJsonValue(source, start));
}

/**
 * Rewrites only x-carriers and components.schemas.CarrierId.enum. Splicing text
 * keeps the rest of the hand-written document (and its formatting) untouched.
 */
function generatedContract(source, carriers, carrierIds) {
  const withCarriers = replaceContractMember(source, memberValueStart(source, 2, 'x-carriers'), carriers, 2);
  const carrierIdStart = memberValueStart(withCarriers, 6, 'CarrierId');
  const carrierIdEnd = endOfJsonValue(withCarriers, carrierIdStart);
  const enumStart = memberValueStart(withCarriers, 8, 'enum', carrierIdStart, carrierIdEnd);
  return replaceContractMember(withCarriers, enumStart, carrierIds, 8);
}

// ---------------------------------------------------------------------------
// Contract-wide checks (unchanged)
// ---------------------------------------------------------------------------

function resolvePointer(reference) {
  if (!reference.startsWith('#/')) throw new Error(`Only local references are supported: ${reference}`);
  let current = contract;
  for (const rawSegment of reference.slice(2).split('/')) {
    const segment = rawSegment.replace(/~1/g, '/').replace(/~0/g, '~');
    current = current?.[segment];
    if (current === undefined) throw new Error(`Unresolved contract reference: ${reference}`);
  }
  return current;
}

function validateReferences(value) {
  if (Array.isArray(value)) {
    value.forEach(validateReferences);
    return;
  }
  if (!value || typeof value !== 'object') return;
  if (typeof value.$ref === 'string') resolvePointer(value.$ref);
  Object.values(value).forEach(validateReferences);
}

function validateOperations() {
  const operationIds = new Set();
  const methods = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options']);
  for (const [route, pathItem] of Object.entries(contract.paths ?? {})) {
    if (!route.startsWith('/')) throw new Error(`Invalid API path: ${route}`);
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!methods.has(method)) continue;
      if (!operation.operationId || operationIds.has(operation.operationId)) {
        throw new Error(`Missing or duplicate operationId for ${method.toUpperCase()} ${route}`);
      }
      if (!operation.responses || Object.keys(operation.responses).length === 0) {
        throw new Error(`Missing responses for ${method.toUpperCase()} ${route}`);
      }
      operationIds.add(operation.operationId);
    }
  }
}

// ---------------------------------------------------------------------------
// Merge
// ---------------------------------------------------------------------------

const carrierDocuments = CARRIER_CATALOG;
if (JSON.stringify(schemas.Stage?.enum) !== JSON.stringify(STAGES)) {
  throw new Error('The app and scraper stage vocabulary must agree');
}
if (JSON.stringify(schemas.RecipientAction?.enum) !== JSON.stringify(RECIPIENT_ACTIONS)) {
  throw new Error('The app and scraper recipient actions must agree');
}
const carrierCapabilities = mergeContractCarriers(carrierDocuments);
const carrierIds = orderedCarrierIds(Object.keys(carrierDocuments), publishedCarrierIds);
if (
  carrierIds.length !== Object.keys(carrierCapabilities).length
  || carrierIds.some((carrierId) => !Object.hasOwn(carrierCapabilities, carrierId))
) {
  throw new Error('x-carriers must define every CarrierId exactly once');
}

// Everything downstream reads the merged document, not the file on disk.
contract['x-carriers'] = carrierCapabilities;
schemas.CarrierId.enum = carrierIds;

validateReferences(contract);
validateOperations();

// ---------------------------------------------------------------------------
// TypeScript
// ---------------------------------------------------------------------------

const enumConstants = {
  CarrierId: 'CARRIER_IDS',
  Stage: 'STAGES',
  SyncStatus: 'SYNC_STATUSES',
};

const swiftSchemaNames = {
  CarrierId: 'CarrierID',
  Stage: 'TrackingStage',
  TrackingEventRow: 'TrackingEvent',
  PackageRow: 'Parcel',
  OkResponse: 'OKResponse',
};

const swiftInlineNames = {
  'AccountExportResponse.account': 'AccountExportAccount',
  'CarrierDetectionResponse.inputSuggested': 'CarrierDetectionInputSuggested',
  'CarrierDetectionResponse.inputSuggested.field': 'CarrierDetectionInputSuggestedField',
  'PackageRow.carrier_data': 'CarrierData',
  // A link's parcel serves its owner the shop as an account's parcel does: one type for both.
  'PublicPackage.shop': 'ParcelShop',
  'PackageRow.carrier_data.routing': 'CarrierDataRouting',
  'PackageRow.carrier_data.routing.provider_input_needed': 'ProviderInputNeeded',
  'PackageRow.carrier_data.routing.provider_input_needed.field': 'ProviderInputNeededField',
  'PackageRow.carrier_data.routing.input_needed': 'CarrierInputNeeded',
  'PackageRow.carrier_data.routing.input_needed.field': 'CarrierInputNeededField',
  'PackageRow.carrier_data.routing.postcode_refused': 'CarrierPostcodeRefused',
  'PackageRow.carrier_data.routing.phone_digits_refused': 'CarrierPhoneDigitsRefused',
  'PackageRow.carrier_data.routing.served_elsewhere': 'CarrierServedElsewhere',
  'PackageRow.carrier_data.routing.input_suggested': 'CarrierInputSuggested',
  'PackageRow.carrier_data.routing.input_suggested.field': 'CarrierInputSuggestedField',
  'ParcelLink.inputNeeded': 'ParcelLinkInputNeeded',
  'ParcelLink.inputNeeded.field': 'ParcelLinkInputNeededField',
  'ParcelLink.inputSuggested': 'ParcelLinkInputSuggested',
  'ParcelLink.inputSuggested.field': 'ParcelLinkInputSuggestedField',
  'ParcelLink.postcode': 'ParcelLinkPostcode',
  'ParcelLink.providerInputNeeded': 'ParcelLinkProviderInputNeeded',
  'ParcelLink.providerInputNeeded.field': 'ParcelLinkProviderInputNeededField',
  'NativePushDeviceRequest.environment': 'NativePushEnvironment',
  'NativePushDeviceRequest.locale': 'NativePushLocale',
};

// Cases named otherwise than their value reads. A value that starts with a digit needs no entry: its
// number is spelt out (2ebox is twoEbox), and these keep the names the apps had before that.
const swiftEnumCaseNames = {
  'CarrierId.139express': 'oneThirtyNineExpress',
  'CarrierId.247express': 'twentyFourSevenExpress',
  'CarrierId.360lion': 'threeSixtyLion',
  'CarrierId.360zebra': 'threeSixtyZebra',
  'CarrierId.4-72': 'fourSeventyTwo',
  'CarrierId.intl-post': 'internationalPost',
  'CarrierId.spring-gds': 'springGDS',
};

/** An `additionalProperties` that is a schema: an object whose keys are free and whose values all take it. */
function isSchema(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function refName(ref) {
  const prefix = '#/components/schemas/';
  if (!ref.startsWith(prefix)) throw new Error(`Unsupported schema reference: ${ref}`);
  return `Api${ref.slice(prefix.length)}`;
}

function typeScriptType(schema) {
  if (schema.$ref) return refName(schema.$ref);
  if (schema.anyOf) return schema.anyOf.map(typeScriptType).join(' | ');
  if (schema.oneOf) return schema.oneOf.map(typeScriptType).join(' | ');
  if (schema.enum) return schema.enum.map((value) => JSON.stringify(value)).join(' | ');
  if (Array.isArray(schema.type)) {
    return schema.type
      .map((type) => typeScriptType({ ...schema, type }))
      .filter((value, index, values) => values.indexOf(value) === index)
      .join(' | ');
  }
  switch (schema.type) {
    case 'string':
      return 'string';
    case 'integer':
    case 'number':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'null':
      return 'null';
    case 'array':
      return `Array<${typeScriptType(schema.items ?? {})}>`;
    case 'object': {
      const entries = Object.entries(schema.properties ?? {});
      if (entries.length === 0 && isSchema(schema.additionalProperties)) {
        return `Record<string, ${typeScriptType(schema.additionalProperties)}>`;
      }
      if (entries.length === 0) return 'Record<string, unknown>';
      const required = new Set(schema.required ?? []);
      const fields = entries.map(
        ([name, property]) =>
          `  ${JSON.stringify(name)}${required.has(name) ? '' : '?'}: ${typeScriptType(property)};`,
      );
      return `{\n${fields.join('\n')}\n}`;
    }
    default:
      return 'unknown';
  }
}

function generatedTypeScript() {
  const lines = [
    '/* This file is generated by scripts/generate-api-contract.mjs. Do not edit. */',
    '',
    `export const CARRIER_CAPABILITIES = ${JSON.stringify(carrierCapabilities, null, 2)} as const;`,
    '',
  ];
  for (const [name, schema] of Object.entries(schemas)) {
    const constant = enumConstants[name];
    if (constant) {
      lines.push(`export const ${constant} = ${JSON.stringify(schema.enum, null, 2)} as const;`);
      lines.push(`export type Api${name} = (typeof ${constant})[number];`, '');
      continue;
    }
    if (schema.type === 'object' && schema.properties) {
      const required = new Set(schema.required ?? []);
      lines.push(`export interface Api${name} {`);
      for (const [propertyName, property] of Object.entries(schema.properties)) {
        lines.push(
          `  ${JSON.stringify(propertyName)}${required.has(propertyName) ? '' : '?'}: ${typeScriptType(property)};`,
        );
      }
      lines.push('}', '');
      continue;
    }
    lines.push(`export type Api${name} = ${typeScriptType(schema)};`, '');
  }
  return `${lines.join('\n').trim()}\n`;
}

// ---------------------------------------------------------------------------
// Swift
// ---------------------------------------------------------------------------

function upperFirst(value) {
  return value ? `${value[0].toUpperCase()}${value.slice(1)}` : value;
}

function lowerCamelIdentifier(value) {
  // Any character a Swift or Kotlin name can't hold separates words: parcels:read is parcelsRead.
  const words = value.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (words.length === 0 || /^[0-9]/.test(words[0])) {
    throw new Error(`Cannot make a Swift or Kotlin identifier of ${value}: its first word must start with a letter. `
      + 'Name an enum value in swiftEnumCaseNames, or give a property another name in contracts/openapi.json');
  }
  return words[0] + words.slice(1).map(upperFirst).join('');
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS_WORDS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const NUMBER_SCALES = [[1_000_000_000, 'Billion'], [1_000_000, 'Million'], [1_000, 'Thousand'], [100, 'Hundred']];

/** A whole number in lower camel case words: 99 is ninetyNine, 1688 oneThousandSixHundredEightyEight. */
function numberWords(number) {
  if (number < 20) return NUMBER_WORDS[number];
  if (number < 100) {
    return TENS_WORDS[Math.floor(number / 10)] + (number % 10 ? upperFirst(NUMBER_WORDS[number % 10]) : '');
  }
  const [size, word] = NUMBER_SCALES.find(([scale]) => number >= scale);
  const rest = number % size;
  return numberWords(Math.floor(number / size)) + word + (rest ? upperFirst(numberWords(rest)) : '');
}

/**
 * An enum value with the number it starts with spelt out, which Swift and Kotlin need for an
 * identifier: 99minutos reads ninetyNine-minutos. A number with a leading zero or more than twelve digits
 * is spelt digit by digit (007 is zeroZeroSeven).
 */
function spelledEnumValue(value) {
  return value.replace(/^\d+/, (digits) => `${/^0\d|\d{13}/.test(digits)
    ? [...digits].map((digit, index) => (index ? upperFirst : String)(NUMBER_WORDS[digit])).join('')
    : numberWords(Number(digits))}-`);
}

function swiftPropertyName(value) {
  return lowerCamelIdentifier(value)
    .replace(/Ids$/, 'IDs')
    .replace(/Id$/, 'ID')
    .replace(/Urls$/, 'URLs')
    .replace(/Url$/, 'URL');
}

function swiftTypeName(schemaName) {
  return swiftSchemaNames[schemaName] ?? schemaName;
}

function swiftReferenceName(reference) {
  const prefix = '#/components/schemas/';
  if (!reference.startsWith(prefix)) {
    throw new Error(`Unsupported Swift schema reference: ${reference}`);
  }
  return swiftTypeName(reference.slice(prefix.length));
}

function swiftEnumCase(schemaName, value) {
  return swiftEnumCaseNames[`${schemaName}.${value}`] ?? swiftPropertyName(spelledEnumValue(value));
}

/**
 * An enum's values with the names `caseName` gives them. Two values given one name (2go is spelt
 * twoGo, as two-go reads) stop the generator, which names both.
 */
function distinctEnumCases(schemaName, values, caseName, language) {
  const valueByName = new Map();
  return values.map((value) => {
    const name = caseName(schemaName, value);
    if (valueByName.has(name)) {
      throw new Error(`${schemaName} values ${valueByName.get(name)} and ${value} are both named ${name} in ${language}; `
        + 'name one of them in swiftEnumCaseNames');
    }
    valueByName.set(name, value);
    return { name, value };
  });
}

function schemaAllowsNull(schema) {
  if (schema?.type === 'null') return true;
  if (Array.isArray(schema?.type) && schema.type.includes('null')) return true;
  return [...(schema?.anyOf ?? []), ...(schema?.oneOf ?? [])].some(schemaAllowsNull);
}

function schemaWithoutNull(schema) {
  if (Array.isArray(schema.type)) {
    const types = schema.type.filter((type) => type !== 'null');
    if (types.length !== 1) throw new Error(`Unsupported Swift type union: ${JSON.stringify(schema.type)}`);
    return { ...schema, type: types[0] };
  }
  for (const key of ['anyOf', 'oneOf']) {
    if (schema[key]) {
      const alternatives = schema[key].filter((value) => !schemaAllowsNull(value));
      if (alternatives.length !== 1) {
        throw new Error(`Unsupported Swift ${key} union: ${JSON.stringify(schema[key])}`);
      }
      return alternatives[0];
    }
  }
  return schema;
}

const swiftInlineSchemas = new Map();

function swiftInlineTypeName(parentSchemaName, propertyName) {
  return swiftInlineNames[`${parentSchemaName}.${propertyName}`]
    ?? `${swiftTypeName(parentSchemaName)}${upperFirst(swiftPropertyName(propertyName))}`;
}

function registerSwiftInlineSchema(parentSchemaName, propertyName, schema) {
  const name = swiftInlineTypeName(parentSchemaName, propertyName);
  const existing = swiftInlineSchemas.get(name);
  if (existing && JSON.stringify(existing.schema) !== JSON.stringify(schema)) {
    throw new Error(`Conflicting inline Swift schema name: ${name}`);
  }
  swiftInlineSchemas.set(name, { name, schema, schemaName: `${parentSchemaName}.${propertyName}` });
  return name;
}

function swiftBaseType(schema, parentSchemaName, propertyName) {
  const value = schemaWithoutNull(schema);
  if (value.$ref) return swiftReferenceName(value.$ref);
  if (value.enum) return registerSwiftInlineSchema(parentSchemaName, propertyName, value);
  switch (value.type) {
    case 'string':
      return value.format === 'uuid' ? 'UUID' : 'String';
    case 'integer':
      return 'Int';
    case 'number':
      return 'Double';
    case 'boolean':
      return 'Bool';
    case 'array':
      return `[${swiftBaseType(value.items ?? {}, parentSchemaName, `${propertyName}Item`)}]`;
    case 'object':
      if (value.properties) return registerSwiftInlineSchema(parentSchemaName, propertyName, value);
      if (isSchema(value.additionalProperties)) {
        return `[String: ${swiftBaseType(value.additionalProperties, parentSchemaName, `${propertyName}Value`)}]`;
      }
      throw new Error(`Object dictionaries are not supported by the Swift generator: ${parentSchemaName}.${propertyName}`);
    default:
      throw new Error(`Unsupported Swift schema at ${parentSchemaName}.${propertyName}: ${JSON.stringify(value)}`);
  }
}

/**
 * What the apps read leniently: a hint one of them cannot read, such as a kind of call or an input newer than the app,
 * is left out, never the parcel, the link, the answer or the list it came in. Peek AI's estimate is a hint beside the
 * carrier's; an input that may find the parcel (`inputSuggested`) is one the server sends only to the apps that ask
 * for it (`X-Peek-Inputs`), and the next one added stays unread by the apps before it. A notice the server sets
 * (`AppNotice`) never stops the list it comes with. The detail a parcel's status asks for (`NeededDetail`), why its
 * check takes long (`CheckingReason`) and when its pickup point is open (`PickupHours`) stand beside what it says.
 */
const lenientSchemas = new Set(['PeekAi', 'AppNotice', 'DeliveryRequest', 'NeededDetail', 'CheckingReason', 'PickupHours']);
const lenientProperties = new Set([
  'CarrierDetectionResponse.inputSuggested',
  'ParcelLink.inputSuggested',
  'ParcelLink.providerInputNeeded',
  'PackageRow.carrier_data.routing.input_suggested',
]);

/** Whether a property is read leniently: its schema's, or its own (`lenientSchemas`, `lenientProperties`). */
function readLeniently(schemaName, propertyName, schema) {
  return (typeof schema.$ref === 'string' && lenientSchemas.has(schema.$ref.split('/').pop()))
    || lenientProperties.has(`${schemaName}.${propertyName}`);
}

function swiftProperty(schemaName, propertyName, schema, required) {
  const specialEmptyArray = schemaName === 'PackageRow' && propertyName === 'tracking_events';
  const optional = !specialEmptyArray && (!required || schemaAllowsNull(schema));
  const lenient = readLeniently(schemaName, propertyName, schema);
  if (lenient && !optional) throw new Error(`${schemaName}.${propertyName} must be optional to be read leniently`);
  return {
    jsonName: propertyName,
    name: swiftPropertyName(propertyName),
    type: swiftBaseType(schema, schemaName, propertyName),
    optional,
    specialEmptyArray,
    lenient,
  };
}

/**
 * The key the iPhone app's decoder reads a JSON name as. It decodes with `.convertFromSnakeCase`, which joins the words
 * underscores split in lower camel case (tracking_url is trackingUrl) and leaves a name without one as it is: pt-br stays
 * pt-br, so its coding key must too. A name whose words Foundation would capitalize in a way this can't tell is refused.
 */
function swiftDecodedKey(jsonName) {
  const [, leading, core, trailing] = /^(_*)(.*?)(_*)$/su.exec(jsonName);
  if (!core.includes('_')) return jsonName;
  const words = core.split('_').filter(Boolean);
  if (words.some((word, index) => !/^\p{L}[\p{L}\p{N}]*$/u.test(word) && !(index && /^\p{N}+$/u.test(word)))) {
    throw new Error(`Cannot tell how Swift's convertFromSnakeCase reads ${jsonName}: `
      + 'give the property a name of letters and digits between underscores, or none, in contracts/openapi.json');
  }
  const [first, ...rest] = words;
  return leading + first.toLowerCase() + rest.map((word) => upperFirst(word.toLowerCase())).join('') + trailing;
}

function swiftCodingKey(property) {
  const decodedName = swiftDecodedKey(property.jsonName);
  return property.name === decodedName
    ? `        case ${property.name}`
    : `        case ${property.name} = ${JSON.stringify(decodedName)}`;
}

function generatedSwiftEnum(schemaName, swiftName, schema) {
  const lines = [
    `enum ${swiftName}: String, Codable, CaseIterable, Hashable, Sendable, Identifiable {`,
  ];
  for (const { name, value } of distinctEnumCases(schemaName, schema.enum, swiftEnumCase, 'Swift')) {
    lines.push(name === value ? `    case ${name}` : `    case ${name} = ${JSON.stringify(value)}`);
  }
  lines.push('', '    var id: String { rawValue }', '}');
  return lines;
}

function generatedSwiftCarrierIdentifier(schema) {
  const cases = distinctEnumCases('CarrierId', schema.enum, swiftEnumCase, 'Swift');
  const lines = [
    'struct CarrierID: RawRepresentable, Codable, CaseIterable, Hashable, Sendable, Identifiable {',
    '    let rawValue: String',
    '',
    '    init(rawValue: String) {',
    '        self.rawValue = rawValue',
    '    }',
    '',
  ];
  for (const item of cases) {
    lines.push(`    static let ${item.name} = CarrierID(rawValue: ${JSON.stringify(item.value)})`);
  }
  lines.push(
    '',
    '    static let allCases: [CarrierID] = [',
    ...cases.map((item) => `        .${item.name},`),
    '    ]',
    '',
    '    init(from decoder: Decoder) throws {',
    '        let container = try decoder.singleValueContainer()',
    '        rawValue = try container.decode(String.self)',
    '    }',
    '',
    '    func encode(to encoder: Encoder) throws {',
    '        var container = encoder.singleValueContainer()',
    '        try container.encode(rawValue)',
    '    }',
    '',
    '    var id: String { rawValue }',
    '}',
  );
  return lines;
}

/** A property's declaration, without its default: a boxed struct computes its properties, and gives the defaults in its init. */
const swiftDeclaration = (property) => `${property.name}: ${property.type}${property.optional ? '?' : ''}`;
const swiftDefault = (property) => (property.specialEmptyArray ? ' = []' : property.optional ? ' = nil' : '');

/**
 * `boxed`: the struct holds its fields by reference and takes a copy of them for a change, so that it still behaves as a
 * value. Every card, button and menu of a list keeps its parcel, whose fields take over a kilobyte: a reference takes 8
 * bytes, copies in one step, and is equal to itself without a look at its fields.
 */
function generatedSwiftStruct(schemaName, swiftName, schema, { boxed = false } = {}) {
  const required = new Set(schema.required ?? []);
  const properties = Object.entries(schema.properties ?? {}).map(([name, value]) =>
    swiftProperty(schemaName, name, value, required.has(name)));
  const conformances = ['Codable', 'Equatable', 'Hashable', 'Sendable'];
  const identifiable = properties.some((property) => property.name === 'id') ? ['Identifiable'] : [];
  const stored = [];
  for (const property of properties) stored.push(`    var ${swiftDeclaration(property)}${swiftDefault(property)}`);
  if (properties.some((property) => property.lenient || property.name !== swiftDecodedKey(property.jsonName))) {
    stored.push('', `    ${boxed ? 'fileprivate' : 'private'} enum CodingKeys: String, CodingKey {`);
    properties.forEach((property) => stored.push(swiftCodingKey(property)));
    stored.push('    }');
  }
  if (!boxed) {
    return { lines: [`struct ${swiftName}: ${[...conformances, ...identifiable].join(', ')} {`, ...stored, '}'], properties };
  }
  const lines = [
    `/// Its fields are held by reference and copied for a change (\`boxed\` in scripts/generate-api-contract.mjs).`,
    `struct ${swiftName}: ${[...conformances, ...identifiable].join(', ')} {`,
    '    private var box: Box',
    '',
    `    private final class Box: Sendable {`,
    `        let fields: ${swiftName}Fields`,
    `        init(_ fields: ${swiftName}Fields) { self.fields = fields }`,
    '    }',
    '',
    '    init(',
    properties.map((property) => `        ${swiftDeclaration(property)}${swiftDefault(property)}`).join(',\n'),
    '    ) {',
    `        box = Box(${swiftName}Fields(`,
    properties.map((property) => `            ${property.name}: ${property.name}`).join(',\n'),
    '        ))',
    '    }',
    '',
    `    init(from decoder: Decoder) throws { box = Box(try ${swiftName}Fields(from: decoder)) }`,
    '    func encode(to encoder: Encoder) throws { try box.fields.encode(to: encoder) }',
    '',
    `    static func == (left: ${swiftName}, right: ${swiftName}) -> Bool { left.box === right.box || left.box.fields == right.box.fields }`,
    '    func hash(into hasher: inout Hasher) { hasher.combine(box.fields) }',
    '',
    `    private mutating func change(_ change: (inout ${swiftName}Fields) -> Void) {`,
    '        var fields = box.fields',
    '        change(&fields)',
    '        box = Box(fields)',
    '    }',
    '',
    ...properties.flatMap((property) => [
      `    var ${swiftDeclaration(property)} {`,
      `        get { box.fields.${property.name} }`,
      `        set { change { $0.${property.name} = newValue } }`,
      '    }',
    ]),
    '}',
    '',
    `private struct ${swiftName}Fields: ${conformances.join(', ')} {`,
    ...stored,
    '}',
  ];
  return { lines, properties };
}

/** A decoder for the parcel, whose events default to none, and for each struct holding a property read leniently. */
function generatedSwiftDecoder(swiftName, properties) {
  const lines = [
    `extension ${swiftName} {`,
    '    init(from decoder: Decoder) throws {',
    '        let values = try decoder.container(keyedBy: CodingKeys.self)',
  ];
  for (const property of properties) {
    if (property.specialEmptyArray) {
      lines.push(
        `        ${property.name} = try values.decodeIfPresent(${property.type}.self, forKey: .${property.name}) ?? []`,
      );
    } else if (property.lenient) {
      lines.push(`        ${property.name} = try? values.decodeIfPresent(${property.type}.self, forKey: .${property.name})`);
    } else if (property.optional) {
      lines.push(
        `        ${property.name} = try values.decodeIfPresent(${property.type}.self, forKey: .${property.name})`,
      );
    } else {
      lines.push(`        ${property.name} = try values.decode(${property.type}.self, forKey: .${property.name})`);
    }
  }
  lines.push('    }', '}');
  return lines;
}

function generatedSwift() {
  swiftInlineSchemas.clear();
  const lines = [
    '// This file is generated by scripts/generate-api-contract.mjs. Do not edit.',
    '',
    'import Foundation',
    '',
  ];
  let parcelProperties = null;
  const lenientDecoders = [];
  for (const [schemaName, schema] of Object.entries(schemas)) {
    const swiftName = swiftTypeName(schemaName);
    if (schema.enum) {
      const generated = schemaName === 'CarrierId'
        ? generatedSwiftCarrierIdentifier(schema)
        : generatedSwiftEnum(schemaName, swiftName, schema);
      lines.push(...generated, '');
    } else if (schema.type === 'object' && schema.properties) {
      const generated = generatedSwiftStruct(schemaName, swiftName, schema, { boxed: schemaName === 'PackageRow' });
      lines.push(...generated.lines, '');
      if (schemaName === 'PackageRow') parcelProperties = generated.properties;
      else if (generated.properties.some((property) => property.lenient)) lenientDecoders.push(generatedSwiftDecoder(swiftName, generated.properties));
    } else {
      throw new Error(`Unsupported top-level Swift schema: ${schemaName}`);
    }
  }
  for (const { name, schema, schemaName } of swiftInlineSchemas.values()) {
    if (schema.enum) {
      lines.push(...generatedSwiftEnum(schemaName, name, schema), '');
    } else {
      const generated = generatedSwiftStruct(schemaName, name, schema);
      lines.push(...generated.lines, '');
      if (generated.properties.some((property) => property.lenient)) lenientDecoders.push(generatedSwiftDecoder(name, generated.properties));
    }
  }
  if (!parcelProperties) throw new Error('PackageRow is required to generate the native Parcel model');
  lines.push(...generatedSwiftDecoder('ParcelFields', parcelProperties), '');
  for (const decoder of lenientDecoders) lines.push(...decoder, '');
  return `${lines.join('\n').trim()}\n`;
}

// ---------------------------------------------------------------------------
// Kotlin
// ---------------------------------------------------------------------------

// The Android app names types and enum cases the way the iPhone app does
// (Parcel, TrackingStage, internationalPost), in Kotlin's casing.
const kotlinSchemaNames = { ...swiftSchemaNames, CarrierId: 'CarrierId', OkResponse: 'OkResponse' };

const kotlinKeywords = new Set(['as', 'break', 'class', 'continue', 'do', 'else', 'false', 'for', 'fun', 'if',
  'in', 'interface', 'is', 'null', 'object', 'package', 'return', 'super', 'this', 'throw', 'true', 'try',
  'typealias', 'typeof', 'val', 'var', 'when', 'while']);

const kotlinKeywordNames = {
  package: 'parcel',
};

function kotlinPropertyName(value) {
  const name = lowerCamelIdentifier(value);
  if (!kotlinKeywords.has(name)) return name;
  if (!kotlinKeywordNames[name]) throw new Error(`${value} is a Kotlin keyword; name it in kotlinKeywordNames`);
  return kotlinKeywordNames[name];
}

function kotlinTypeName(schemaName) {
  return kotlinSchemaNames[schemaName] ?? schemaName;
}

function kotlinReferenceName(reference) {
  const prefix = '#/components/schemas/';
  if (!reference.startsWith(prefix)) {
    throw new Error(`Unsupported Kotlin schema reference: ${reference}`);
  }
  return kotlinTypeName(reference.slice(prefix.length));
}

function kotlinEnumCase(schemaName, value) {
  return upperFirst(swiftEnumCaseNames[`${schemaName}.${value}`] ?? lowerCamelIdentifier(spelledEnumValue(value)));
}

function kotlinEnumCases(schemaName, values) {
  return distinctEnumCases(schemaName, values, kotlinEnumCase, 'Kotlin');
}

const kotlinInlineSchemas = new Map();
/** The types read leniently somewhere, each with its own serializer (`LenientSerializer` in ApiJson.kt). */
const kotlinLenientTypes = new Set();

function registerKotlinInlineSchema(parentSchemaName, propertyName, schema) {
  const name = swiftInlineNames[`${parentSchemaName}.${propertyName}`]
    ?? `${kotlinTypeName(parentSchemaName)}${upperFirst(kotlinPropertyName(propertyName))}`;
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) {
    throw new Error(`Cannot name the Kotlin type for ${parentSchemaName}.${propertyName}; name it in swiftInlineNames`);
  }
  const existing = kotlinInlineSchemas.get(name);
  if (existing && JSON.stringify(existing.schema) !== JSON.stringify(schema)) {
    throw new Error(`Conflicting inline Kotlin schema name: ${name}`);
  }
  kotlinInlineSchemas.set(name, { name, schema, schemaName: `${parentSchemaName}.${propertyName}` });
  return name;
}

function kotlinBaseType(schema, parentSchemaName, propertyName) {
  const value = schemaWithoutNull(schema);
  if (value.$ref) return kotlinReferenceName(value.$ref);
  if (value.enum) return registerKotlinInlineSchema(parentSchemaName, propertyName, value);
  switch (value.type) {
    case 'string':
      return value.format === 'uuid' ? 'UUID' : 'String';
    case 'integer':
      return 'Int';
    case 'number':
      return 'Double';
    case 'boolean':
      return 'Boolean';
    case 'array':
      return `List<${kotlinBaseType(value.items ?? {}, parentSchemaName, `${propertyName}Item`)}>`;
    case 'object':
      if (value.properties) return registerKotlinInlineSchema(parentSchemaName, propertyName, value);
      if (isSchema(value.additionalProperties)) {
        return `Map<String, ${kotlinBaseType(value.additionalProperties, parentSchemaName, `${propertyName}Value`)}>`;
      }
      throw new Error(`Object dictionaries are not supported by the Kotlin generator: ${parentSchemaName}.${propertyName}`);
    default:
      throw new Error(`Unsupported Kotlin schema at ${parentSchemaName}.${propertyName}: ${JSON.stringify(value)}`);
  }
}

function generatedKotlinEnum(schemaName, kotlinName, schema) {
  const cases = kotlinEnumCases(schemaName, schema.enum);
  return [
    '@Serializable',
    `enum class ${kotlinName}(val rawValue: String) {`,
    ...cases.map((item) => `    @SerialName(${JSON.stringify(item.value)}) ${item.name}(${JSON.stringify(item.value)}),`),
    '    ;',
    '',
    '    companion object {',
    `        fun fromRawValue(rawValue: String): ${kotlinName}? = entries.firstOrNull { it.rawValue == rawValue }`,
    '    }',
    '}',
  ];
}

// Open like the Swift CarrierID: a carrier the scraper adds after a release
// still decodes, and the published ones read as CarrierId.Dhl.
// The ids are getters, and entries is read lazily from arrays of a thousand
// ids each, because one class initializer that stores every id goes past the
// JVM's 64 KB limit on a method once the catalog holds about 3,300 carriers.
const KOTLIN_CARRIER_ID_CHUNK = 1000;

function generatedKotlinCarrierIdentifier(schema) {
  const cases = kotlinEnumCases('CarrierId', schema.enum);
  const chunks = [];
  for (let start = 0; start < cases.length; start += KOTLIN_CARRIER_ID_CHUNK) {
    chunks.push(cases.slice(start, start + KOTLIN_CARRIER_ID_CHUNK));
  }
  return [
    '@Serializable',
    '@JvmInline',
    'value class CarrierId(val rawValue: String) {',
    '    companion object {',
    ...cases.map((item) => `        val ${item.name}: CarrierId get() = CarrierId(${JSON.stringify(item.value)})`),
    '',
    '        val entries: List<CarrierId> by lazy {',
    `            listOf(${chunks.map((_, index) => `CarrierIdEntries${index}.ids`).join(', ')})`,
    '                .flatMap { ids -> ids.map { CarrierId(it) } }',
    '        }',
    '    }',
    '}',
    ...chunks.flatMap((chunk, index) => [
      '',
      `private object CarrierIdEntries${index} {`,
      '    val ids = arrayOf(',
      ...chunk.map((item) => `        ${JSON.stringify(item.value)},`),
      '    )',
      '}',
    ]),
  ];
}

function generatedKotlinClass(schemaName, kotlinName, schema) {
  const required = new Set(schema.required ?? []);
  const lines = ['@Serializable', `data class ${kotlinName}(`];
  for (const [jsonName, value] of Object.entries(schema.properties)) {
    const name = kotlinPropertyName(jsonName);
    const type = kotlinBaseType(value, schemaName, jsonName);
    const annotations = [];
    if (name !== jsonName) annotations.push(`@SerialName(${JSON.stringify(jsonName)})`);
    // A hint the app can't read, a value added after a release, reads as none, not what it came in (lenientProperties).
    if (readLeniently(schemaName, jsonName, value)) {
      if (!required.has(jsonName) || schemaAllowsNull(value)) kotlinLenientTypes.add(type);
      else throw new Error(`${schemaName}.${jsonName} must be optional to be read leniently`);
      annotations.push(`@Serializable(with = Lenient${type}Serializer::class)`);
    }
    // The server may leave a parcel's history out or send null; both read as none.
    if (schemaName === 'PackageRow' && jsonName === 'tracking_events') {
      annotations.push('@Serializable(with = TrackingEventsSerializer::class)');
      lines.push(`    ${annotations.join(' ')} val ${name}: ${type} = emptyList(),`);
    } else if (!required.has(jsonName) || schemaAllowsNull(value)) {
      lines.push(`    ${[...annotations, ''].join(' ')}val ${name}: ${type}? = null,`);
    } else {
      lines.push(`    ${[...annotations, ''].join(' ')}val ${name}: ${type},`);
    }
  }
  lines.push(')');
  return lines;
}

function generatedKotlin() {
  kotlinInlineSchemas.clear();
  kotlinLenientTypes.clear();
  const body = [];
  for (const [schemaName, schema] of Object.entries(schemas)) {
    const kotlinName = kotlinTypeName(schemaName);
    if (schema.enum) {
      body.push(...(schemaName === 'CarrierId'
        ? generatedKotlinCarrierIdentifier(schema)
        : generatedKotlinEnum(schemaName, kotlinName, schema)), '');
    } else if (schema.type === 'object' && schema.properties) {
      body.push(...generatedKotlinClass(schemaName, kotlinName, schema), '');
    } else {
      throw new Error(`Unsupported top-level Kotlin schema: ${schemaName}`);
    }
  }
  for (const { name, schema, schemaName } of kotlinInlineSchemas.values()) {
    body.push(...(schema.enum
      ? generatedKotlinEnum(schemaName, name, schema)
      : generatedKotlinClass(schemaName, name, schema)), '');
  }
  for (const type of [...kotlinLenientTypes].sort()) {
    body.push(`object Lenient${type}Serializer : KSerializer<${type}?> by LenientSerializer(${type}.serializer())`, '');
  }
  const lines = [
    '// This file is generated by scripts/generate-api-contract.mjs. Do not edit.',
    '@file:UseSerializers(UuidSerializer::class)',
    '',
    'package com.plhery.peekdeliverytracker.core.api',
    '',
    'import java.util.UUID',
    'import kotlinx.serialization.KSerializer',
    'import kotlinx.serialization.SerialName',
    'import kotlinx.serialization.Serializable',
    'import kotlinx.serialization.UseSerializers',
    '',
    ...body,
  ];
  return `${lines.join('\n').trim()}\n`;
}

// ---------------------------------------------------------------------------
// Write or check
// ---------------------------------------------------------------------------

const outputs = [
  [contractPath, generatedContract(contractSource, carrierCapabilities, carrierIds)],
  [typesPath, generatedTypeScript()],
  [swiftPath, generatedSwift()],
  [kotlinPath, generatedKotlin()],
];

/** Reports scraper/contract disagreements before the generic staleness message. */
function describeCarrierDrift() {
  const folderIds = new Set(Object.keys(carrierDocuments));
  const contractIds = publishedCarrierIds;
  const added = [...folderIds].filter((id) => !contractIds.includes(id));
  const removed = contractIds.filter((id) => !folderIds.has(id));
  const problems = [];
  if (added.length > 0) {
    problems.push(`scraper carriers missing from contracts/openapi.json: ${added.sort().join(', ')}`);
  }
  if (removed.length > 0) {
    problems.push(
      `contracts/openapi.json lists carriers absent from the scraper catalog: ${removed.sort().join(', ')}`,
    );
  }
  return problems;
}

if (process.argv.includes('--check')) {
  const drift = describeCarrierDrift();
  if (drift.length > 0) {
    throw new Error(`${drift.join('; ')}. Run npm run contract:generate.`);
  }
  const stale = [];
  for (const [target, expected] of outputs) {
    const current = await readFile(target, 'utf8').catch(() => '');
    if (current !== expected) stale.push(path.relative(root, target));
  }
  if (stale.length > 0) {
    throw new Error(
      `Generated API contract files are stale: ${stale.join(', ')}. Run npm run contract:generate.`,
    );
  }
  console.log(`Generated API contract files are current for ${carrierIds.length} carriers.`);
} else {
  for (const [target, contents] of outputs) {
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, contents);
    console.log(`Wrote ${path.relative(root, target)}`);
  }
}
