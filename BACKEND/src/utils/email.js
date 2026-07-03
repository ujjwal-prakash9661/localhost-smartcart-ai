import nodemailer from "nodemailer";

console.log("EMAIL_USER from env:", process.env.EMAIL_USER);
console.log("EMAIL_PASS from env:", process.env.EMAIL_PASS ? "******" : "NOT SET");

const sendEmail = async (to, subject, html) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.error("EMAIL_USER or EMAIL_PASS not set in environment variables");
            return { success: false, error: "Email credentials not configured" };
        }

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS.replace(/\s+/g, ''), // Remove any accidental spaces
            },
        });

        // Verify connection
        await transporter.verify();
        console.log("SMTP connection verified successfully");

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject,
            html,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent successfully: %s", info.messageId);
        return { success: true };
    } catch (error) {
        console.error("Email sending error details:", error);
        return { success: false, error: error.message };
    }
};

export { sendEmail };
