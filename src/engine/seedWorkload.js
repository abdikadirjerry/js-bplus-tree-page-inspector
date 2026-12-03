import { createBPlusTree, insertKey } from './bplusTree.js';

export const PRESET_KEYS = [10, 25, 42, 7, 63, 88, 19, 54, 91, 33, 76];

export function buildSeededTree(order = 4) {
  let tree = createBPlusTree(order);
  for (const k of PRESET_KEYS) {
    tree = insertKey(tree, k, `tuple@blk_${k * 4}`);
  }
  return tree;
}
