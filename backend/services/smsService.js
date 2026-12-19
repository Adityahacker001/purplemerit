import client from "../config/twilio.js";

const getServiceSid = () => {
    return process.env.TWILIO_VERIFY_SERVICE_SID.trim();
};

export const sendOTP = async (phone) => {
    console.log("SEND OTP:", {
        serviceSid: getServiceSid(),
        phoneEnding: phone.slice(-4)
    });

    const verification = await client.verify.v2
        .services(getServiceSid())
        .verifications.create({
            to: phone.trim(),
            channel: "sms"
        });

    console.log("Send OTP result:", {
        sid: verification.sid,
        status: verification.status
    });

    return verification;
};

export const verifyOTP = async (phone, code) => {
    console.log("VERIFY OTP:", {
        serviceSid: getServiceSid(),
        phoneEnding: phone.slice(-4),
        codeLength: code.length
    });

    const verification = await client.verify.v2
        .services(getServiceSid())
        .verificationChecks.create({
            to: phone.trim(),
            code: code.trim()
        });

    console.log("Verification status:", verification.status);

    return verification.status === "approved";
};