export function calculatorRequestRecipient(value: string | undefined) {
  const email = value?.trim();
  return email && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email) ? email : "";
}

export function calculatorRequestDraft(
  recipient: string,
  calculator: string,
  details: string,
) {
  const email = calculatorRequestRecipient(recipient);
  const name = calculator.trim();
  const description = details.trim();
  if (
    !email ||
    !name ||
    name.length > 100 ||
    !description ||
    description.length > 600
  ) {
    return "";
  }

  const body = `Calculator idea: ${name}\r\n\r\n${description.replace(/\r?\n/g, "\r\n")}`;
  return `mailto:${email}?subject=New%20calculator%20request&body=${encodeURIComponent(body)}`;
}
