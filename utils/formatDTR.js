export function formatDTR(records) {
  const map = {};

  if (!Array.isArray(records)) return map;

  records.forEach((r) => {
    if (!r?.date) return;

    // 🔥 CRITICAL FIX: normalize date
    const key = new Date(r.date).toISOString().split("T")[0];

    map[key] = {
      am_in: r.am_in || r.morningIn || "",
      am_out: r.am_out || r.morningOut || "",
      pm_in: r.pm_in || r.afternoonIn || "",
      pm_out: r.pm_out || r.afternoonOut || "",
    };
  });

  return map;
}