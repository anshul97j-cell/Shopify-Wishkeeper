import { json } from "@remix-run/node";
import db from "../db.server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "https://checkout-feedback-tool.myshopify.com",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function loader({ request }) {
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");
  const shop = url.searchParams.get("shop");

  try {
    if (customerId) {
      const items = await db.customerWishlist.findMany({
        where: { customerId, shop },
        orderBy: { createdAt: "desc" },
      });
      return json({ success: true, type: "customer", items }, { headers: CORS_HEADERS });
    }

    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    const items = await db.guestWishlist.findMany({
      where: { ipAddress, shop },
      orderBy: { createdAt: "desc" },
    });

    return json({ success: true, type: "guest", items }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error("WishKeeper List Error:", error);
    return json({ success: false, error: error.message }, { status: 500, headers: CORS_HEADERS });
  }
}