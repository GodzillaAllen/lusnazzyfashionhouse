import { CartView } from "@/components/storefront/cart-view";
import { getSettings } from "@/lib/settings";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const settings = await getSettings();
  return (
    <div className="container-luxe min-h-screen pt-28 lg:pt-36">
      <CartView
        locale={normalizeLocale(locale) as Locale}
        currency={settings.currency}
        shippingFee={settings.shippingFee}
        freeShippingThreshold={settings.freeShippingThreshold}
      />
    </div>
  );
}
