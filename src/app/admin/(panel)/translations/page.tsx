import { PageHeader } from "@/components/admin/ui";
import { SaveBar } from "@/components/admin/save-bar";
import { saveTranslations } from "../actions";
import { prisma } from "@/lib/prisma";
import { LOCALES, LOCALE_META } from "@/lib/i18n/config";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Cell = { id: string; value: string };
type Row = { key: string; cells: Record<string, Cell | undefined> };

export default async function TranslationsPage() {
  await requireAccess("translations");
  const rows = await prisma.translation.findMany({
    orderBy: [{ namespace: "asc" }, { key: "asc" }],
  });

  // Group by namespace -> key -> locale
  const grouped = new Map<string, Map<string, Row>>();
  for (const r of rows) {
    if (!grouped.has(r.namespace)) grouped.set(r.namespace, new Map());
    const ns = grouped.get(r.namespace)!;
    if (!ns.has(r.key)) ns.set(r.key, { key: r.key, cells: {} });
    ns.get(r.key)!.cells[r.locale] = { id: r.id, value: r.value };
  }

  const inputCls =
    "w-full rounded-lg border border-ink/12 bg-white px-3 py-2 text-sm text-ink focus:border-crimson-500 focus:outline-none focus:ring-1 focus:ring-crimson-500/30";

  return (
    <div className="p-6 lg:p-10">
      <PageHeader
        title="Translations"
        subtitle="Edit every storefront label in English, Burmese and Kachin. Changes go live immediately."
      />

      <form action={saveTranslations}>
        <div className="space-y-8">
          {[...grouped.entries()].map(([namespace, keys]) => (
            <section key={namespace} className="overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-soft">
              <div className="border-b border-ink/8 bg-cream/60 px-5 py-3">
                <h2 className="font-display text-lg font-semibold capitalize text-ink">{namespace}</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink/8 text-left text-xs uppercase tracking-wider text-ink/45">
                      <th className="w-48 px-5 py-2.5 font-medium">Key</th>
                      {LOCALES.map((loc) => (
                        <th key={loc} className="px-5 py-2.5 font-medium">
                          {LOCALE_META[loc].englishLabel}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/6">
                    {[...keys.values()].map((row) => (
                      <tr key={row.key} className="align-top">
                        <td className="px-5 py-3">
                          <code className="text-xs text-ink/55">{row.key}</code>
                        </td>
                        {LOCALES.map((loc) => {
                          const cell = row.cells[loc];
                          if (!cell) return <td key={loc} className="px-5 py-3 text-ink/30">—</td>;
                          return (
                            <td key={loc} className="px-5 py-3">
                              <textarea
                                name={`t_${cell.id}`}
                                defaultValue={cell.value}
                                rows={1}
                                className={`${inputCls} resize-y ${LOCALE_META[loc].font === "burmese" ? "font-burmese" : ""}`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>

        <SaveBar label="Save Translations" />
      </form>
    </div>
  );
}
