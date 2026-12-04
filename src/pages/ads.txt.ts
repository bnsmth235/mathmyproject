import { advertising } from "../advertising/config";

export const GET = () =>
  new Response(advertising.adsText, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
