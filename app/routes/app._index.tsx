import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Page, Card, Text, BlockStack } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
    await authenticate.admin(request);
    const count = await db.guestWishlist.count();
    return json({ count });
};

export default function Stats() {
    const { count } = useLoaderData<typeof loader>();
    return (
        <Page>
            <TitleBar title="WishKeeper Stats" />
            <Card>
                <BlockStack gap="200">
                    <Text as="p" variant="bodyMd">Stats page working!</Text>
                    <Text as="p" variant="bodyMd">Guest items: {count}</Text>
                </BlockStack>
            </Card>
        </Page>
    );
}