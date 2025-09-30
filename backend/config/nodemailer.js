import nodemailer from "nodemailer";

export const sendEmail = async (to, subject, html) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // use SSL
      auth: {
        user: process.env.COMPANY_EMAIL,     // must be full Gmail address
        pass: process.env.COMPANY_EMAIL_PASS // 16-char app password
      }
    });

    const mailOptions = {
      from: `"Homopathy Store" <${process.env.COMPANY_EMAIL}>`,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully to:", to);
  } catch (error) {
    console.error("❌ Email sending error:", error.message);
    throw error;
  }
};
