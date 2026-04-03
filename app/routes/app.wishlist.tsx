import { useLoaderData } from "@remix-run/react";
import { json } from "@remix-run/node";
import { useState, useEffect } from "react";
import type { LoaderFunctionArgs } from "@remix-run/node";
import {
  Page, Layout, Card, IndexTable,
  Text, Thumbnail, Badge, BlockStack, InlineStack,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  const [customerItems, guestItems] = await Promise.all([
    db.customerWishlist.findMany({ orderBy: { createdAt: "desc" } }),
    db.guestWishlist.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  const allItems = [
    ...customerItems.map((item) => ({ ...item, type: "customer" })),
    ...guestItems.map((item) => ({ ...item, type: "guest" })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return json({ allItems });
};

export default function Index() {
  const { allItems } = useLoaderData<typeof loader>();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <Page>
      <TitleBar title="WishKeeper Dashboard" />
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <Card padding="0">
              {isClient ? (
                <IndexTable
                  resourceName={{ singular: "item", plural: "items" }}
                  itemCount={allItems.length}
                  headings={[
                    { title: "Product" },
                    { title: "Type" },
                    { title: "Customer / Guest ID" },
                    { title: "Shop" },
                    { title: "Price" },
                    { title: "Added" },
                  ]}
                  selectable={false}
                >
                  {allItems.map((item, index) => (
                    <IndexTable.Row id={item.id} key={item.id} position={index}>
                      <IndexTable.Cell>
                        <InlineStack gap="300" align="start" blockAlign="center">
                          {item.productImage && (
                            <Thumbnail source={item.productImage} alt={item.productTitle} size="small" />
                          )}
                          <Text variant="bodyMd" fontWeight="semibold" as="span">
                            {item.productTitle}
                          </Text>
                        </InlineStack>
                      </IndexTable.Cell>
                      <IndexTable.Cell>
                        {item.type === "customer" ? (
                          <Badge tone="success">Customer</Badge>
                        ) : (
                          <Badge tone="info">Guest</Badge>
                        )}
                      </IndexTable.Cell>
                      <IndexTable.Cell>
                        <Text variant="bodyMd" as="span">
                          {item.type === "customer" ? (item as any).customerId : (item as any).ipAddress}
                        </Text>
                      </IndexTable.Cell>
                      <IndexTable.Cell>
                        <Text variant="bodyMd" as="span">{item.shop}</Text>
                      </IndexTable.Cell>
                      <IndexTable.Cell>
                        <Text variant="bodyMd" as="span">
                          {item.productPrice ? `$${item.productPrice}` : "—"}
                        </Text>
                      </IndexTable.Cell>
                      <IndexTable.Cell>
                        <Text variant="bodyMd" as="span">
                          {new Date(item.createdAt).toLocaleDateString("en-US")}
                        </Text>
                      </IndexTable.Cell>
                    </IndexTable.Row>
                  ))}
                </IndexTable>
              ) : (
                <div style={{ padding: "40px", textAlign: "center" }}>
                  <Text as="p" variant="bodyMd" tone="subdued">Loading...</Text>
                </div>
              )}
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}