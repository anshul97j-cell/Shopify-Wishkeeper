import { json } from "@remix-run/node";
import db from "../db.server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "https://checkout-feedback-tool.myshopify.com",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// ─── Handle OPTIONS preflight ─────────────────────
export async function loader({ request }) {
  return new Response(null, { headers: CORS_HEADERS });
}

export async function action({ request }) {
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const body = await request.json();
  const { customerId, productId, shop } = body;

  try {
    if (customerId) {
      await db.customerWishlist.delete({
        where: { customerId_shop_productId: { customerId, shop, productId } },
      });
      return json({ success: true, type: "customer" }, { headers: CORS_HEADERS });
    }

    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    await db.guestWishlist.delete({
      where: { ipAddress_shop_productId: { ipAddress, shop, productId } },
    });

    return json({ success: true, type: "guest" }, { headers: CORS_HEADERS });
  } catch (error) {
    console.error("WishKeeper Remove Error:", error);
    return json({ success: false, error: error.message }, { status: 500, headers: CORS_HEADERS });
  }
}