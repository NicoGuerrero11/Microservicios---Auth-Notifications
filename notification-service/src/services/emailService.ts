import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not set");
}
const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(input: {
    userId: string;
    email: string;
}) {
    const { data, error } = await resend.emails.send({
        from: process.env.MAIL_FROM!,
        to: input.email,
        subject: "¡Bienvenido!",
        html: `<p>Hola <strong>${escapeHtml(input.email)}</strong>, ¡gracias por registrarte!</p>`,
    });

    if (error) {
        console.error("[resend] Error:", error);
        throw new Error(error.message);
    }
    console.log("[resend] Sent:", data);
}

function escapeHtml(s: string) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
