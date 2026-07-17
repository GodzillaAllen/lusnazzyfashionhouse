import { Plus, Building2 } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/ui";
import { SaveBar } from "@/components/admin/save-bar";
import { DeleteButton } from "@/components/admin/delete-button";
import { saveSettings, saveBank, deleteBank } from "../actions";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/20";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink/80">{label}</span>
      {children}
    </label>
  );
}

export default async function SettingsPage() {
  await requireAccess("settings");
  const [settings, banks] = await Promise.all([
    getSettings(),
    prisma.bankAccount.findMany({ orderBy: { position: "asc" } }),
  ]);

  return (
    <div className="p-6 lg:p-10">
      <PageHeader title="Settings" subtitle="Store configuration, shipping and payment accounts" />

      {/* Site settings */}
      <form action={saveSettings}>
        <Panel className="p-6">
          <h2 className="mb-5 font-display text-xl font-semibold text-ink">Store</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Currency">
              <select name="currency" defaultValue={settings.currency} className={inputCls}>
                <option value="MMK">MMK (Kyat)</option>
                <option value="USD">USD (Dollar)</option>
              </select>
            </Field>
            <Field label="Measurement Unit">
              <select name="measurementUnit" defaultValue={settings.measurementUnit} className={inputCls}>
                <option value="in">Inches (in)</option>
                <option value="cm">Centimetres (cm)</option>
              </select>
            </Field>
            <Field label="Shipping Fee">
              <input name="shippingFee" type="number" min="0" defaultValue={settings.shippingFee} className={inputCls} />
            </Field>
            <Field label="Free Shipping Over">
              <input name="freeShippingThreshold" type="number" min="0" defaultValue={settings.freeShippingThreshold} className={inputCls} />
            </Field>
          </div>

          <h2 className="mb-5 mt-8 font-display text-xl font-semibold text-ink">Announcement Bar</h2>
          <Field label="Announcement (shown across the top of the store)">
            <input name="announcement" defaultValue={settings.announcement} className={inputCls} />
          </Field>

          <h2 className="mb-5 mt-8 font-display text-xl font-semibold text-ink">Contact</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone">
              <input name="contactPhone" defaultValue={settings.contactPhone} className={inputCls} />
            </Field>
            <Field label="Email">
              <input name="contactEmail" type="email" defaultValue={settings.contactEmail} className={inputCls} />
            </Field>
            <Field label="Address">
              <input name="contactAddress" defaultValue={settings.contactAddress} className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-5">
              <Field label="Facebook URL">
                <input name="facebookUrl" defaultValue={settings.facebookUrl} className={inputCls} />
              </Field>
              <Field label="Instagram URL">
                <input name="instagramUrl" defaultValue={settings.instagramUrl} className={inputCls} />
              </Field>
            </div>
          </div>
        </Panel>
        <SaveBar label="Save Settings" />
      </form>

      {/* Bank accounts */}
      <div className="mt-12">
        <h2 className="mb-4 font-display text-2xl font-semibold text-ink">Payment Accounts</h2>
        <p className="mb-5 text-sm text-ink/55">
          Customers transfer to these accounts and upload a receipt at checkout.
        </p>

        <div className="space-y-4">
          {banks.map((b) => (
            <Panel key={b.id} className="p-5">
              <form action={saveBank} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <input type="hidden" name="id" value={b.id} />
                <Field label="Bank / Wallet">
                  <input name="bankName" defaultValue={b.bankName} className={inputCls} />
                </Field>
                <Field label="Account Name">
                  <input name="accountName" defaultValue={b.accountName} className={inputCls} />
                </Field>
                <Field label="Account Number">
                  <input name="accountNumber" defaultValue={b.accountNumber} className={inputCls} />
                </Field>
                <Field label="Note">
                  <input name="note" defaultValue={b.note ?? ""} className={inputCls} />
                </Field>
                <div className="flex items-center gap-2">
                  <input type="hidden" name="position" value={b.position} />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-crimson-600 px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-crimson-700"
                  >
                    Save
                  </button>
                  <DeleteButton action={deleteBank.bind(null, b.id)} label="" confirmText={`Delete ${b.bankName}?`} />
                </div>
              </form>
            </Panel>
          ))}
        </div>

        {/* Add new bank */}
        <Panel className="mt-4 border-dashed p-5">
          <h3 className="mb-4 flex items-center gap-2 font-medium text-ink">
            <Plus className="h-4 w-4 text-crimson-600" /> Add Payment Account
          </h3>
          <form action={saveBank} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Field label="Bank / Wallet">
              <input name="bankName" required placeholder="KBZ Bank" className={inputCls} />
            </Field>
            <Field label="Account Name">
              <input name="accountName" required placeholder="LuSnazzy Fashion House" className={inputCls} />
            </Field>
            <Field label="Account Number">
              <input name="accountNumber" required placeholder="0123 4567 8901" className={inputCls} />
            </Field>
            <Field label="Note">
              <input name="note" placeholder="Optional" className={inputCls} />
            </Field>
            <div>
              <input type="hidden" name="position" value={banks.length} />
              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-crimson-600 px-5 py-2.5 text-sm font-medium text-crimson-700 transition-colors hover:bg-crimson-50"
              >
                <Building2 className="h-4 w-4" /> Add
              </button>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
}
