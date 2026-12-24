/**
 * What this client can ask a reader for beyond the delivery postcode, named to the server in `X-Peek-Inputs`: phone
 * digits, and who delivers a parcel nobody answered for. The server suggests one only to the clients that name it.
 */
export const CLIENT_INPUTS = 'phoneDigits, carrierQuestion';
