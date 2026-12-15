// Run with: node tests/validate-data.js
const fs = require("fs");
const vm = require("vm");
const source = fs.readFileSync("assets/services.js", "utf8");
const context = { window: {} };
vm.runInNewContext(source, context);
const rows = context.window.SERVICE_DATA;
function validateDataset(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return { valid:false, reason:"At least one service record is required." };
  const ids = new Set();
  for (const row of rows) {
    if (!row || !String(row.service_id || "").trim() || !String(row.name || "").trim()) return { valid:false, reason:"A service is missing its ID or name." };
    if (ids.has(String(row.service_id))) return { valid:false, reason:"Duplicate service ID found." };
    ids.add(String(row.service_id));
    if (!Number.isFinite(Number(row.duration_min)) || Number(row.duration_min) <= 0) return { valid:false, reason:"Service duration must be a positive number." };
    if (!Number.isFinite(Number(row.price)) || Number(row.price) < 0) return { valid:false, reason:"Service price must be zero or greater." };
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(row.available_slot || ""))) return { valid:false, reason:"Available time must use HH:MM format." };
  }
  return { valid:true, reason:"Dataset is valid." };
}
const tests = [
  ["T01 normal input", validateDataset(rows).valid === true && rows.length === 24],
  ["T02 empty input", validateDataset([]).valid === false],
  ["T03 negative duration", validateDataset([{service_id:"TEST-1",name:"Synthetic test",duration_min:-5,price:10,available_slot:"09:00"}]).valid === false]
];
for (const [name, passed] of tests) console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
if (tests.some(([, passed]) => !passed)) process.exitCode = 1;
