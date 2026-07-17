"use client";

import { useState } from "react";
import { GripVertical, Plus, Ruler, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Field = { label: string; required: boolean };

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/20";

export function CustomSizeEditor({
  initialAllow,
  initialSurcharge,
  initialFields,
}: {
  initialAllow: boolean;
  initialSurcharge: number;
  initialFields: Field[];
}) {
  const [allow, setAllow] = useState(initialAllow);
  const [fields, setFields] = useState<Field[]>(
    initialFields.length ? initialFields : [{ label: "", required: true }],
  );

  function update(i: number, patch: Partial<Field>) {
    setFields((prev) => prev.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  }
  function add() {
    setFields((prev) => [...prev, { label: "", required: true }]);
  }
  function remove(i: number) {
    setFields((prev) => prev.filter((_, idx) => idx !== i));
  }

  // Only persist fields with a label
  const serialised = JSON.stringify(fields.filter((f) => f.label.trim()));

  return (
    <section className="rounded-2xl border border-ink/8 bg-white p-6 shadow-soft">
      <h2 className="mb-1 flex items-center gap-2 font-display text-xl font-semibold text-ink">
        <Ruler className="h-5 w-5 text-crimson-600" /> Custom Size (Made to Measure)
      </h2>
      <p className="mb-5 text-sm text-ink/55">
        Let customers order this piece tailored to their own measurements.
      </p>

      {/* hidden input carrying the measurement field definitions */}
      <input type="hidden" name="measurementFields" value={serialised} />

      <label className="mb-5 inline-flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          name="allowCustomSize"
          checked={allow}
          onChange={(e) => setAllow(e.target.checked)}
          className="h-4 w-4 accent-crimson-600"
        />
        <span className="text-sm font-medium text-ink/80">Allow custom-size orders for this product</span>
      </label>

      <div className={cn("space-y-5", !allow && "pointer-events-none opacity-50")}>
        <label className="block max-w-xs">
          <span className="mb-1.5 block text-sm font-medium text-ink/80">Tailoring surcharge</span>
          <input
            name="customSizeSurcharge"
            type="number"
            min="0"
            step="any"
            defaultValue={initialSurcharge}
            className={inputCls}
          />
          <span className="mt-1 block text-xs text-ink/45">Added to the price when a customer orders custom size.</span>
        </label>

        <div>
          <p className="mb-2 text-sm font-medium text-ink/80">Measurements to collect</p>
          <div className="space-y-2">
            {fields.map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                <GripVertical className="h-4 w-4 shrink-0 text-ink/25" />
                <input
                  value={f.label}
                  onChange={(e) => update(i, { label: e.target.value })}
                  placeholder="e.g. Waist, Hip, Thigh, Inseam"
                  className={inputCls}
                />
                <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-ink/60">
                  <input
                    type="checkbox"
                    checked={f.required}
                    onChange={(e) => update(i, { required: e.target.checked })}
                    className="h-3.5 w-3.5 accent-crimson-600"
                  />
                  Required
                </label>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label="Remove field"
                  className="shrink-0 cursor-pointer rounded-lg border border-rose-200 p-2 text-rose-600 transition-colors hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={add}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-crimson-600 px-4 py-2 text-xs font-medium text-crimson-700 transition-colors hover:bg-crimson-50"
          >
            <Plus className="h-3.5 w-3.5" /> Add measurement
          </button>
        </div>
      </div>
    </section>
  );
}
