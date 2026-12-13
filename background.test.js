const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(require.resolve("./background.js"), "utf8");

function setup(get) {
  let onCreated;
  const updates = [];
  const tabGroups = {
    onCreated: { addListener: (listener) => { onCreated = listener; } },
    get,
    update: async (id, { title }) => { updates.push({ id, title }); },
  };
  vm.runInNewContext(source, { chrome: { tabGroups } });
  return { onCreated, updates };
}

test("preserves a title assigned after the creation event", async () => {
  const { onCreated, updates } = setup(async () => ({ title: "Work" }));
  await onCreated({ id: 42, title: "" });
  assert.deepEqual(updates, []);
});

test("assigns an emoji to a group that is still untitled", async () => {
  const { onCreated, updates } = setup(async () => ({}));
  await onCreated({ id: 42 });
  assert.equal(updates.length, 1);
  assert.equal(updates[0].id, 42);
  assert.match(updates[0].title, /\p{Extended_Pictographic}/u);
});

test("does not update a group that disappeared", async () => {
  const { onCreated, updates } = setup(async () => { throw new Error("Gone"); });
  await onCreated({ id: 42 });
  assert.deepEqual(updates, []);
});
