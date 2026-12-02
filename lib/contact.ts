const email = "samihoutsonen@gmail.com";

function gmailCompose(options?: { subject?: string; body?: string }) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: email,
  });
  if (options?.subject) params.set("su", options.subject);
  if (options?.body) params.set("body", options.body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export const contactLinks = {
  email,
  general: gmailCompose(),
  sayHi: gmailCompose({
    subject: "Hej från samidev.se",
    body: "Hej Sami!\n\n",
  }),
};