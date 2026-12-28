function parseOptionalNumber(raw: FormDataEntryValue | null): number | undefined {
    if (raw === null) return undefined;
    const trimmed = String(raw).trim();
    if (trimmed === "") return undefined;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : Number.NaN;
}