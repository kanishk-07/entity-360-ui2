import type { Profile } from "./profile";

function cell(value: string) {
  const text = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function profileCsv(profile: Profile) {
  const rows = [["Entity 360 · Mock data", "Record", "Field", "Value"]];
  for (const [section, groups] of Object.entries(profile.sections)) {
    for (const group of groups) {
      for (const [name, value] of Object.entries(group.fields)) {
        rows.push([section, group.title, name, value]);
      }
    }
  }
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
}
