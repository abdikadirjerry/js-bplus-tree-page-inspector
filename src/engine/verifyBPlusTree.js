import {
  collectLevels,
  createBPlusTree,
  insertKey,
  rangeScanLeaves,
  searchWithTrace,
} from './bplusTree.js';

let tree = createBPlusTree(3);
for (const k of [5, 15, 25, 35, 45, 55, 65]) {
  tree = insertKey(tree, k, `row_${k}`);
}

const levels = collectLevels(tree.root);
if (levels.length < 3) {
  throw new Error(`Expected B+ tree height >= 3 for order 3 with 7 keys, got ${levels.length}`);
}

const hit = searchWithTrace(tree, 35);
if (!hit.found || hit.value !== 'row_35') {
  throw new Error('Expected point lookup hit for key 35');
}

const range = rangeScanLeaves(tree, 15, 55);
const keys = range.matchedEntries.map((e) => e.key);
if (JSON.stringify(keys) !== JSON.stringify([15, 25, 35, 45, 55])) {
  throw new Error(`Unexpected range scan keys: ${JSON.stringify(keys)}`);
}

console.log('[PASS] PageTree B+ tree splits, point lookups, and leaf range scans verified.');
