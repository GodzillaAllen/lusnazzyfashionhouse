import { CheckoutForm } from "@/components/storefront/checkout-form";
import { getTranslator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;

  const [t, settings, banks] = await Promise.all([
    getTranslator(locale),
    getSettings(),
    prisma.bankAccount.findMany({ where: { active: true }, orderBy: { position: "asc" } }),
  ]);

  return (
    <div className="container-luxe min-h-screen pt-28 lg:pt-36">
      <h1 className="mb-10 font-display text-4xl font-semibold text-ink sm:text-5xl">
        {t("checkout.title")}
      </h1>
      <CheckoutForm
        locale={locale}
        currency={settings.currency}
        shippingFee={settings.shippingFee}
        freeShippingThreshold={settings.freeShippingThreshold}
        banks={banks.map((b) => ({
          id: b.id,
          bankName: b.bankName,
          accountName: b.accountName,
          accountNumber: b.accountNumber,
          note: b.note,
        }))}
      />
    </div>
  );
}
