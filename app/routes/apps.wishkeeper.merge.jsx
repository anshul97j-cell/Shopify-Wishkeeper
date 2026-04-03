// app/routes/apps.wishkeeper.merge.jsx
// API route to merge guest wishlist into customer wishlist on login

import { json } from "@remix-run/node";
import db from "../db.server";

export async function action({ request }) {
  const body = await request.json();
  const { customerId, shop, guestItems } = body;

  if (!guestItems || guestItems.length === 0) {
    return json({ success: true, merged: 0 });
  }

  try {
    await Promise.all(
      guestItems.map((item) =>
        db.customerWishlist.upsert({
          where: {
            customerId_shop_productId: {
              customerId,
              shop,
              productId: item.productId,
            },
          },
          update: {},
          create: {
            customerId,
            shop,
            productId: item.productId,
            variantId: item.variantId || null,
            productTitle: item.productTitle,
            productImage: item.productImage || null,
            productPrice: item.productPrice || null,
            productHandle: item.productHandle,
          },
        })
      )
    );

    return json({ success: true, merged: guestItems.length });
  } catch (error) {
    console.error("WishKeeper Merge Error:", error);
    return json({ success: false, error: error.message }, { status: 500 });
  }
}