const email = "samihoutsonen@gmail.com";

type MailMessage = {
  subject: string;
  body: string;
};

const sayHiMessage: MailMessage = {
  subject: "Hej från samidev.se",
  body: "Hej Sami!\n\n",
};

const garvisMessage: MailMessage = {
  subject: "Hej från samidev.se – GARVIS och samarbete",
  body: "Hej Sami!\n\nJag vill gärna prata om GARVIS och samarbete.\n\n",
};

function gmailCompose(options?: Partial<MailMessage>) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: email,
  });
  if (options?.subject) params.set("su", options.subject);
  if (options?.body) params.set("body", options.body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}

function mailto(options?: Partial<MailMessage>) {
  const params = new URLSearchParams();
  if (options?.subject) params.set("subject", options.subject);
  if (options?.body) params.set("body", options.body);
  const query = params.toString();
  return `mailto:${email}${query ? `?${query}` : ""}`;
}

/**
 * Shared Gmail and mailto links for a project. Both links use the same
 * subject and body, so the recipient sees the same context either way.
 */
export function projectContactLinks(projectName: string) {
  const message: MailMessage = {
    subject: `Hej från samidev.se – ${projectName}`,
    body: `Hej Sami!\n\nJag vill gärna prata om ${projectName} och samarbete.\n\n`,
  };
  return {
    ...message,
    gmail: gmailCompose(message),
    mailto: mailto(message),
  };
}

export const contactLinks = {
  email,
  general: gmailCompose(),
  sayHi: gmailCompose(sayHiMessage),
  mailto: mailto(sayHiMessage),
  garvis: gmailCompose(garvisMessage),
  garvisMailto: mailto(garvisMessage),
};
