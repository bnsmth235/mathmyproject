const publisherPattern = /^pub-\d{16}$/;

export function advertisingSettings({
  publisher = "",
  verification = false,
  enabled = false,
  slot = "",
} = {}) {
  if (publisher && !publisherPattern.test(publisher)) {
    throw new Error(
      "ADSENSE_PUBLISHER_ID must be the pub- ID supplied by Google.",
    );
  }
  if (enabled && (!publisher || !/^\d+$/.test(slot))) {
    throw new Error(
      "Live AdSense requires a publisher ID and a manual display ad slot.",
    );
  }
  const client = publisher ? `ca-${publisher}` : "";
  return {
    client,
    verification: verification ? client : "",
    slot: enabled ? slot : "",
    adsText: publisher
      ? `google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`
      : "",
  };
}

export const advertising = advertisingSettings({
  publisher: import.meta.env?.ADSENSE_PUBLISHER_ID?.trim(),
  verification: import.meta.env?.ADSENSE_VERIFY === "true",
  enabled: import.meta.env?.ADSENSE_LIVE === "true",
  slot: import.meta.env?.ADSENSE_SLOT_ID?.trim(),
});
