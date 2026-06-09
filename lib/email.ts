import "server-only"

type SendEmailInput = {
  to: string
  subject: string
  text: string
}

export async function sendEmail({ to, subject, text }: SendEmailInput) {
  console.info(
    [
      "[email] Sending email",
      `To: ${to}`,
      `Subject: ${subject}`,
      "Body:",
      text,
    ].join("\n"),
  )
}

export async function sendOtpEmail({
  email,
  code,
  expiresAt,
}: {
  email: string
  code: string
  expiresAt: Date
}) {
  await sendEmail({
    to: email,
    subject: "Your M14 inc sign-in code",
    text: [
      `Your M14 inc sign-in code is ${code}.`,
      `This code expires at ${expiresAt.toISOString()}.`,
      "If you did not request this code, you can ignore this email.",
    ].join("\n\n"),
  })
}
