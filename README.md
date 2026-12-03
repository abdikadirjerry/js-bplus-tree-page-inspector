# PageTree — Database B+ Tree Index & Page Split Studio (`js-bplus-tree-page-inspector`)

An interactive **Database B+ Tree Index Engine, Page Split Visualizer, and Leaf Sibling Range-Scan Studio** built with **React, JavaScript, and Tailwind CSS**.

## Core Engineering Features
- **Dynamic Order ($M = 3, 4, 5$) B+ Tree Engine (`src/engine/bplusTree.js`):** Demonstrates internal separator key promotion, leaf page splits, and horizontal `nextLeafId` sibling links.
- **Root-to-Leaf Lookup & Range-Scan Tracer:** Highlights exact page hops (`INT-01 -> LEAF-03`) for point queries and sequential leaf-chain scans for `BETWEEN low AND high` queries.

## Running Locally
```bash
npm install
npm run dev
```
