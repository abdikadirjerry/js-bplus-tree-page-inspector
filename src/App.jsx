import { useMemo, useState } from 'react';
import { BPlusHierarchyCanvas } from './components/BPlusHierarchyCanvas';
import { IndexOperationsDeck } from './components/IndexOperationsDeck';
import { QueryTracePanel } from './components/QueryTracePanel';
import { TopIndexHeader } from './components/TopIndexHeader';
import {
  collectLevels,
  createBPlusTree,
  insertKey,
  rangeScanLeaves,
  searchWithTrace,
} from './engine/bplusTree';
import { buildSeededTree } from './engine/seedWorkload';

export function App() {
  const [tree, setTree] = useState(() => buildSeededTree(4));
  const [searchTrace, setSearchTrace] = useState(() => searchWithTrace(buildSeededTree(4), 42));
  const [rangeResult, setRangeResult] = useState(() => rangeScanLeaves(buildSeededTree(4), 20, 65));
  const [activeMode, setActiveMode] = useState('SEARCH');

  const levels = useMemo(() => collectLevels(tree.root), [tree]);

  const handleChangeOrder = (newOrder) => {
    const rebuilt = buildSeededTree(newOrder);
    setTree(rebuilt);
    setSearchTrace(searchWithTrace(rebuilt, 42));
    setRangeResult(rangeScanLeaves(rebuilt, 20, 65));
  };

  const handleInsertKey = (key, val) => {
    const next = insertKey(tree, key, val);
    setTree(next);
    const trace = searchWithTrace(next, key);
    setSearchTrace(trace);
    setActiveMode('SEARCH');
  };

  const handleInsertRandomBurst = () => {
    let curr = tree;
    let lastKey = 50;
    for (let i = 0; i < 4; i += 1) {
      lastKey = Math.floor(Math.random() * 98) + 1;
      curr = insertKey(curr, lastKey, `tuple@blk_${lastKey * 4}`);
    }
    setTree(curr);
    setSearchTrace(searchWithTrace(curr, lastKey));
    setActiveMode('SEARCH');
  };

  const handleSearchKey = (key) => {
    setSearchTrace(searchWithTrace(tree, key));
    setActiveMode('SEARCH');
  };

  const handleRangeScan = (low, high) => {
    setRangeResult(rangeScanLeaves(tree, low, high));
    setActiveMode('RANGE');
  };

  const highlightedPageIds =
    activeMode === 'RANGE'
      ? rangeResult?.visitedLeafIds || []
      : searchTrace?.visitedPageIds || [];

  const highlightedKey = activeMode === 'SEARCH' && searchTrace?.found ? searchTrace.key : null;

  return (
    <div className="min-h-screen bg-[#060d10] text-teal-50">
      <TopIndexHeader
        tree={tree}
        levels={levels}
        onChangeOrder={handleChangeOrder}
        onResetPreset={() => handleChangeOrder(tree.order)}
        onClearTree={() => {
          const empty = createBPlusTree(tree.order);
          setTree(empty);
          setSearchTrace(null);
          setRangeResult(null);
        }}
      />

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <IndexOperationsDeck
            onInsertKey={handleInsertKey}
            onInsertRandomBurst={handleInsertRandomBurst}
            onSearchKey={handleSearchKey}
            onRangeScan={handleRangeScan}
          />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-8">
          <BPlusHierarchyCanvas
            levels={levels}
            order={tree.order}
            highlightedPageIds={highlightedPageIds}
            highlightedKey={highlightedKey}
          />
          <QueryTracePanel searchTrace={searchTrace} rangeResult={rangeResult} />
        </div>
      </main>
    </div>
  );
}

export default App;
