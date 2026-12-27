import { strict as assert } from "node:assert";
import { test } from "node:test";
import { directory, searchPeople } from "./directory";
import { getProfile } from "./profile";
import { profileCsv } from "./report";

test("partial names ignore case and extra whitespace and keep ambiguous matches", () => {
  assert.deepEqual(
    searchPeople(" mEh ").map((p) => p.name),
    ["Aarav Mehta", "Kabir Mehta"],
  );
  assert.deepEqual(
    searchPeople("aV   ra").map((p) => p.name),
    ["Aarav Rao"],
  );
  assert.equal(searchPeople("   ").length, directory.length);
  assert.equal(searchPeople("no.such.person").length, 0);
  assert.equal(getProfile("unknown"), undefined);
});

test("every person in the network has a navigable profile and a reciprocal link", () => {
  for (const person of directory) {
    const profile = getProfile(person.id);
    assert.ok(profile);
    const links = profile.sections.Relationships;
    assert.equal(new Set(links.map((link) => link.id)).size, links.length);
    for (const link of links.filter((node) => node.kind === "person")) {
      const peer = getProfile(link.id);
      assert.equal(peer?.person.name, link.title);
      const reverse = peer?.sections.Relationships.find((edge) => edge.id === person.id);
      assert.equal(reverse?.fields.Relationship, link.fields.Relationship);
      assert.equal(reverse?.fields["Linked through"], link.fields["Linked through"]);
    }
  }
});

test("overview scores and counts agree with regulatory records", () => {
  for (const person of directory) {
    const profile = getProfile(person.id);
    assert.ok(profile);
    const { risk, sections } = profile;
    assert.equal(risk.scores.length, 12);
    assert.ok(risk.scores.every((value) => value >= 0 && value <= 100));
    assert.equal(sections.Regulatory[1].fields["Dec 2026"], risk.scores.at(-1) + " / 100");
    const sum = Object.values(risk.counts).reduce((total, n) => total + Number(n), 0);
    assert.equal(sum, sections.Regulatory.length - 2);
  }
});

test("CSV preserves masked IDs, escapes quotes and treats formulas as text", () => {
  const profile = getProfile(directory[0].id);
  assert.ok(profile);
  profile.sections.Identity[0].fields.Alias = '=SUM(1,2) "sample"';
  const csv = profileCsv(profile);
  assert.ok(csv.includes(profile.sections.Identity[1].fields.PAN));
  assert.ok(csv.includes(`"'=SUM(1,2) ""sample"""`));
  for (const section of Object.keys(profile.sections)) assert.ok(csv.includes('"' + section + '"'));
});
