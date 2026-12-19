import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// =======================================
// Send email using Brevo HTTPS API
// =======================================

const sendBrevoEmail = async ({
    to,
    subject,
    html,
    text
}) => {

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;

    const senderName =
        process.env.BREVO_SENDER_NAME || "Creators.app";

    if (!apiKey || !senderEmail) {

        throw new Error(
            "Brevo email configuration missing."
        );

    }

    const payload = {
        sender: {
            name: senderName,
            email: senderEmail
        },

        to: [
            {
                email: to,
                contactPixelTrackingConsent: false
            }
        ],

        subject,

        ...(html && {
            htmlContent: html
        }),

        ...(text && {
            textContent: text
        })
    };

    const response = await fetch(
        "https://api.brevo.com/v3/smtp/email",
        {
            method: "POST",

            headers: {
                accept: "application/json",
                "api-key": apiKey,
                "Content-Type": "application/json"
            },

            body: JSON.stringify(payload),

            signal: AbortSignal.timeout(15000)
        }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {

        const error = new Error(
            `Brevo email failed: HTTP ${response.status}`
        );

        error.code = `BREVO_${response.status}`;

        throw error;

    }

    console.log("Email sent to Brevo successfully.");

    return result;
};

// =======================================
// Send email using Gmail SMTP
// =======================================

const sendGmailEmail = async ({
    to,
    subject,
    html,
    text
}) => {

    if (
        !process.env.EMAIL_USER ||
        !process.env.EMAIL_PASS
    ) {
        throw new Error(
            "Gmail email configuration missing."
        );
    }

    const transporter = nodemailer.createTransport({

        service: "gmail",

        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },

        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 30000

    });

    return transporter.sendMail({

        from: `"Creators.app" <${process.env.EMAIL_USER}>`,

        to,

        subject,

        html,

        text

    });
};

// =======================================
// Main email service
// =======================================

export const sendEmail = async ({
    to,
    subject,
    html,
    text
}) => {

    const provider =
        process.env.EMAIL_PROVIDER || "gmail";

    if (provider === "brevo") {

        return sendBrevoEmail({
            to,
            subject,
            html,
            text
        });
    }

    if (provider === "gmail") {

        return sendGmailEmail({
            to,
            subject,
            html,
            text
        });
    }

    throw new Error(
        "Unsupported email provider."
    );
};