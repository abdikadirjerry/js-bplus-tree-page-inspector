let nextPageSeq = 1;

function allocPageId(isLeaf) {
  const prefix = isLeaf ? 'LEAF' : 'INT';
  const id = `${prefix}-${String(nextPageSeq).padStart(2, '0')}`;
  nextPageSeq += 1;
  return id;
}

export function resetPageAllocator() {
  nextPageSeq = 1;
}

export function createBPlusTree(order = 4) {
  resetPageAllocator();
  return {
    order,
    root: {
      pageId: allocPageId(true),
      isLeaf: true,
      keys: [],
      values: [],
      children: [],
      nextLeafId: null,
    },
    stats: {
      totalInserts: 0,
      leafSplits: 0,
      internalSplits: 0,
    },
  };
}

function splitLeaf(leaf, order) {
  const mid = Math.ceil(leaf.keys.length / 2);
  const rightKeys = leaf.keys.slice(mid);
  const rightValues = leaf.values.slice(mid);

  leaf.keys = leaf.keys.slice(0, mid);
  leaf.values = leaf.values.slice(0, mid);

  const rightLeaf = {
    pageId: allocPageId(true),
    isLeaf: true,
    keys: rightKeys,
    values: rightValues,
    children: [],
    nextLeafId: leaf.nextLeafId,
  };
  leaf.nextLeafId = rightLeaf.pageId;

  return {
    promotedKey: rightLeaf.keys[0],
    rightNode: rightLeaf,
  };
}

function splitInternal(node) {
  const mid = Math.floor(node.keys.length / 2);
  const promotedKey = node.keys[mid];

  const rightNode = {
    pageId: allocPageId(false),
    isLeaf: false,
    keys: node.keys.slice(mid + 1),
    values: [],
    children: node.children.slice(mid + 1),
    nextLeafId: null,
  };

  node.keys = node.keys.slice(0, mid);
  node.children = node.children.slice(0, mid + 1);

  return { promotedKey, rightNode };
}

function insertRecursive(node, key, value, tree) {
  if (node.isLeaf) {
    const existingIdx = node.keys.indexOf(key);
    if (existingIdx !== -1) {
      node.values[existingIdx] = value;
      return null;
    }

    let pos = 0;
    while (pos < node.keys.length && node.keys[pos] < key) {
      pos += 1;
    }
    node.keys.splice(pos, 0, key);
    node.values.splice(pos, 0, value);

    if (node.keys.length >= tree.order) {
      tree.stats.leafSplits += 1;
      return splitLeaf(node, tree.order);
    }
    return null;
  }

  let childIdx = 0;
  while (childIdx < node.keys.length && key >= node.keys[childIdx]) {
    childIdx += 1;
  }

  const splitResult = insertRecursive(node.children[childIdx], key, value, tree);
  if (!splitResult) return null;

  node.keys.splice(childIdx, 0, splitResult.promotedKey);
  node.children.splice(childIdx + 1, 0, splitResult.rightNode);

  if (node.keys.length >= tree.order) {
    tree.stats.internalSplits += 1;
    return splitInternal(node);
  }
  return null;
}

export function insertKey(prevTree, rawKey, rawValue) {
  const key = Number(rawKey);
  if (!Number.isFinite(key)) return prevTree;

  const tree = structuredClone(prevTree);
  tree.stats.totalInserts += 1;
  const value = rawValue || `row_ptr_${key}`;

  const rootSplit = insertRecursive(tree.root, key, value, tree);
  if (rootSplit) {
    const newRoot = {
      pageId: allocPageId(false),
      isLeaf: false,
      keys: [rootSplit.promotedKey],
      values: [],
      children: [tree.root, rootSplit.rightNode],
      nextLeafId: null,
    };
    tree.root = newRoot;
  }

  return tree;
}

export function searchWithTrace(tree, targetKey) {
  const key = Number(targetKey);
  const visitedPageIds = [];
  let comparisons = 0;
  let curr = tree.root;

  while (curr) {
    visitedPageIds.push(curr.pageId);
    if (curr.isLeaf) {
      for (let i = 0; i < curr.keys.length; i += 1) {
        comparisons += 1;
        if (curr.keys[i] === key) {
          return {
            found: true,
            key,
            value: curr.values[i],
            leafPageId: curr.pageId,
            visitedPageIds,
            comparisons,
          };
        }
      }
      return {
        found: false,
        key,
        value: null,
        leafPageId: curr.pageId,
        visitedPageIds,
        comparisons,
      };
    }

    let idx = 0;
    while (idx < curr.keys.length) {
      comparisons += 1;
      if (key >= curr.keys[idx]) {
        idx += 1;
      } else {
        break;
      }
    }
    curr = curr.children[idx];
  }

  return { found: false, key, value: null, leafPageId: null, visitedPageIds, comparisons };
}

export function rangeScanLeaves(tree, minKey, maxKey) {
  const low = Math.min(Number(minKey), Number(maxKey));
  const high = Math.max(Number(minKey), Number(maxKey));
  const visitedLeafIds = [];
  const matchedEntries = [];

  // Descend to leftmost leaf containing >= low
  let curr = tree.root;
  while (curr && !curr.isLeaf) {
    let idx = 0;
    while (idx < curr.keys.length && low >= curr.keys[idx]) {
      idx += 1;
    }
    curr = curr.children[idx];
  }

  // Collect all leaves in order by following rightmost spine or level traversal
  const allLeaves = collectLevels(tree.root).at(-1) || [];
  const startIdx = allLeaves.findIndex((leaf) => leaf.pageId === curr?.pageId);

  if (startIdx !== -1) {
    for (let i = startIdx; i < allLeaves.length; i += 1) {
      const leaf = allLeaves[i];
      visitedLeafIds.push(leaf.pageId);
      for (let k = 0; k < leaf.keys.length; k += 1) {
        const entryKey = leaf.keys[k];
        if (entryKey >= low && entryKey <= high) {
          matchedEntries.push({
            key: entryKey,
            value: leaf.values[k],
            pageId: leaf.pageId,
          });
        }
      }
      if (leaf.keys.length > 0 && leaf.keys[leaf.keys.length - 1] > high) {
        break;
      }
    }
  }

  return { low, high, visitedLeafIds, matchedEntries };
}

export function collectLevels(root) {
  if (!root) return [];
  const levels = [];
  let queue = [root];
  while (queue.length > 0) {
    levels.push(queue);
    const next = [];
    for (const node of queue) {
      if (!node.isLeaf && node.children.length > 0) {
        next.push(...node.children);
      }
    }
    queue = next;
  }
  return levels;
}
