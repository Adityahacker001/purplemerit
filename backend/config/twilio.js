import twilio from "twilio";
import dotenv from "dotenv";

dotenv.config({ override: true });

const accountSid = process.env.TWILIO_ACCOUNT_SID.trim();
const authToken = process.env.TWILIO_AUTH_TOKEN.trim();

const client = twilio(accountSid, authToken);

export default client;