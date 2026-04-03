import { Page, Card, Text } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

export default function Settings() {
    return (
        <Page>
            <TitleBar title="Settings" />
            <Card>
                <Text as="p" variant="bodyMd">Working on it.</Text>
            </Card>
        </Page>
    );
}