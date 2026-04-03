import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import db from "../db.server";

export async function loader({ request }) {
  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");
  const shop = url.searchParams.get("shop");

  try {
    if (customerId) {
      const items = await db.customerWishlist.findMany({
        where: { customerId, shop },
        orderBy: { createdAt: "desc" },
      });
      return json({ items, type: "customer" });
    }

    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const items = await db.guestWishlist.findMany({
      where: { ipAddress, shop },
      orderBy: { createdAt: "desc" },
    });

    return json({ items, type: "guest" });
  } catch (error) {
    return json({ items: [], error: error.message });
  }
}

function WishlistCard({ item, onRemove }) {
  return (
    <div style={styles.card}>
      {item.productImage && (
        <img src={item.productImage} alt={item.productTitle} style={styles.image} />
      )}
      <div style={styles.info}>
        <h3 style={styles.title}>{item.productTitle}</h3>
        {item.productPrice && (
          <p style={styles.price}>${item.productPrice}</p>
        )}
        <div style={styles.actions}>
          <button style={styles.viewBtn} onClick={() => window.location.href = "/products/" + item.productHandle}>
            View Product
          </button>
          <button style={styles.removeBtn} onClick={() => onRemove(item.productId)}>
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WishlistPage() {
  const { items, type } = useLoaderData();

  function handleRemove(productId) {
    const params = new URLSearchParams(window.location.search);
    const customerId = params.get("customerId");
    const shop = params.get("shop");

    fetch("/apps/wishkeeper/remove", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, customerId, shop }),
    }).then(() => window.location.reload());
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>My Wishlist</h1>
      {type === "guest" && (
        <p style={styles.guestNote}>
          You are browsing as a guest. Login to save your wishlist permanently!
        </p>
      )}
      {items.length === 0 ? (
        <div style={styles.empty}>
          <p>Your wishlist is empty!</p>
          <button style={styles.shopBtn} onClick={() => window.location.href = "/"}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div style={styles.grid}>
          {items.map((item) => (
            <WishlistCard key={item.id} item={item} onRemove={handleRemove} />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: "1200px", margin: "0 auto", padding: "40px 20px", fontFamily: "sans-serif" },
  heading: { fontSize: "32px", marginBottom: "20px", color: "#333" },
  guestNote: { background: "#fff8e1", border: "1px solid #ffe082", padding: "12px 16px", borderRadius: "8px", marginBottom: "24px", color: "#795548" },
  empty: { textAlign: "center", padding: "60px 20px", color: "#999" },
  shopBtn: { marginTop: "16px", color: "#333", fontWeight: "bold", background: "none", border: "none", cursor: "pointer", fontSize: "16px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "24px" },
  card: { border: "1px solid #eee", borderRadius: "12px", overflow: "hidden", background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  image: { width: "100%", height: "200px", objectFit: "cover" },
  info: { padding: "16px" },
  title: { fontSize: "16px", fontWeight: "600", marginBottom: "8px", color: "#333" },
  price: { fontSize: "14px", color: "#888", marginBottom: "12px" },
  actions: { display: "flex", gap: "8px" },
  viewBtn: { flex: 1, padding: "8px", background: "#333", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", cursor: "pointer" },
  removeBtn: { flex: 1, padding: "8px", background: "#fff", color: "#ff4d4d", border: "1px solid #ff4d4d", borderRadius: "6px", fontSize: "13px", cursor: "pointer" },
};