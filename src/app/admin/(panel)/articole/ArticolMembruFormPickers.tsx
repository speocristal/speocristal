"use client";

import { useMemo, useState } from "react";
import { AdminSearchableSingleSelect } from "@/app/admin/_components/AdminSearchableSingleSelect";
import { FieldDescription, FieldError } from "@/components/admin-ui/field";
import type { MembruPickerOption } from "@/lib/member/picker";
import { membruPickerOptionIdForLabel } from "@/lib/member/picker";
import { ARTICOLE_MEMBRU_LIMITS } from "@/lib/articol-membru";
import {
  RapoarteListFilterMultiSelect,
  type RapoarteListFilterOption,
} from "../rapoarte/RapoarteListFilterMultiSelect";
import type { PesteraClubOption } from "../rapoarte/PesteriClubMultiSelect";

type ArticolIntocmitSelectProps = {
  options: MembruPickerOption[];
  defaultValue: string;
  name: string;
  id: string;
  maxLength: number;
  required?: boolean;
  invalid?: boolean;
  error?: string;
};

export function ArticolIntocmitSelect({
  options,
  defaultValue,
  name,
  id,
  maxLength,
  required,
  invalid,
  error,
}: ArticolIntocmitSelectProps) {
  const [intocmit, setIntocmit] = useState(defaultValue.slice(0, maxLength));
  const [selectedOptionId, setSelectedOptionId] = useState(() =>
    membruPickerOptionIdForLabel(defaultValue, options),
  );

  const selectOptions = useMemo(
    () => options.map((option) => ({ id: option.id, label: option.label })),
    [options],
  );

  return (
    <div className="grid gap-2">
      <input type="hidden" name={name} value={intocmit} required={required} />
      <AdminSearchableSingleSelect
        id={id}
        options={selectOptions}
        selectedOptionId={selectedOptionId}
        onSelectedOptionIdChange={(optionId) => {
          setSelectedOptionId(optionId);
          const option = options.find((item) => item.id === optionId);
          if (option) {
            setIntocmit(option.label.slice(0, maxLength));
          }
        }}
        displayValue={intocmit}
        placeholder="Alege membru…"
        invalid={invalid}
        searchPlaceholder="Caută membru…"
      />
      {!error ? (
        <FieldDescription>
          Un singur membru din registru — caută și selectează din listă.
        </FieldDescription>
      ) : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  );
}

type ArticolPesteriClubSelectProps = {
  name: string;
  options: PesteraClubOption[];
  defaultValue?: number[];
  invalid?: boolean;
  error?: string;
};

export function ArticolPesteriClubSelect({
  name,
  options,
  defaultValue = [],
  error,
}: ArticolPesteriClubSelectProps) {
  const filterOptions: RapoarteListFilterOption[] = useMemo(
    () =>
      options
        .map((pestera) => ({ id: String(pestera.id), label: pestera.nume }))
        .sort((a, b) => a.label.localeCompare(b.label, "ro")),
    [options],
  );

  const [selectedIds, setSelectedIds] = useState(() => defaultValue.map(String));

  const onChange = (next: string[]) => {
    if (next.length > ARTICOLE_MEMBRU_LIMITS.pesteriClub) {
      return;
    }
    setSelectedIds(next);
  };

  return (
    <div className="grid gap-2">
      {selectedIds.map((pesteraId) => (
        <input key={pesteraId} type="hidden" name={name} value={pesteraId} />
      ))}
      <RapoarteListFilterMultiSelect
        id="articol-pesteri-club"
        label="Peșteri club"
        emptyLabel="Nicio peșteră selectată"
        searchPlaceholder="Caută peșteră…"
        options={filterOptions}
        value={selectedIds}
        onChange={onChange}
      />
      <FieldDescription>
        Peșteri din registrul intern legate de articol (max. {ARTICOLE_MEMBRU_LIMITS.pesteriClub}).
      </FieldDescription>
      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  );
}