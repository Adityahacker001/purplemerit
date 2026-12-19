import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, html, text }) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error("Email configuration missing.");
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
        to: {name: "", address: to},
        subject,
        html,
        text
    });
};
