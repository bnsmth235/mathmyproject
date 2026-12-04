import { describe, expect, it } from "vitest";
import { calculatorRequestDraft, calculatorRequestRecipient } from "./request";

describe("calculator request emails", () => {
  it("uses a configured mailbox and rejects missing or malformed addresses", () => {
    expect(calculatorRequestRecipient(" ideas+web@example.com ")).toBe(
      "ideas+web@example.com",
    );
    expect(calculatorRequestRecipient(undefined)).toBe("");
    expect(calculatorRequestRecipient("ideas@example.com?bcc=other")).toBe("");
  });

  it("encodes request text as the email body", () => {
    const url = new URL(
      calculatorRequestDraft(
        "ideas@example.com",
        "Paint & primer",
        "How many gallons?\n&bcc=someone@example.com",
      ),
    );
    expect(url.pathname).toBe("ideas@example.com");
    expect(url.searchParams.get("subject")).toBe("New calculator request");
    expect(url.searchParams.get("body")).toBe(
      "Calculator idea: Paint & primer\r\n\r\nHow many gallons?\r\n&bcc=someone@example.com",
    );
    expect(url.searchParams.has("bcc")).toBe(false);
  });

  it("rejects blank or oversized requests", () => {
    expect(calculatorRequestDraft("ideas@example.com", " ", "Details")).toBe(
      "",
    );
    expect(
      calculatorRequestDraft("ideas@example.com", "Paint", "x".repeat(601)),
    ).toBe("");
  });
});
