const email = "samihoutsonen@gmail.com";

const defaultSubject = "Hej från samidev.se";
const defaultBody = "Hej Sami!\n\n";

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

function mailto(options?: { subject?: string; body?: string }) {
  const params = new URLSearchParams();
  if (options?.subject) params.set("subject", options.subject);
  if (options?.body) params.set("body", options.body);
  const query = params.toString();
  return `mailto:${email}${query ? `?${query}` : ""}`;
}

export const contactLinks = {
  email,
  general: gmailCompose(),
  sayHi: gmailCompose({ subject: defaultSubject, body: defaultBody }),
  garvis: gmailCompose({
    subject: "Hej från samidev.se – GARVIS och samarbete",
    body: "Hej Sami!\n\nJag vill gärna prata om GARVIS och samarbete.\n\n",
  }),
  mailto: mailto({ subject: defaultSubject, body: defaultBody }),
};
