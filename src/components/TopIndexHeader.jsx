export function TopIndexHeader({
  tree,
  levels,
  onChangeOrder,
  onResetPreset,
  onClearTree,
}) {
  const leafNodes = levels.at(-1) || [];
  const totalPages = levels.reduce((acc, lvl) => acc + lvl.length, 0);
  const totalIndexedKeys = leafNodes.reduce((acc, leaf) => acc + leaf.keys.length, 0);

  return (
    <header className="border-b border-teal-950/90 bg-[#04090b] px-6 py-4">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-extrabold tracking-wider text-teal-50">
              PAGE<span className="text-amber-400">TREE</span>
            </span>
            <span className="rounded border border-amber-400/50 bg-amber-400/15 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
              B+ TREE INDEX (ORDER M={tree.order})
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Database Page Split Visualizer, Internal Routing Keys &amp; Leaf Sibling Range-Scan Engine
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-teal-900 bg-[#0e1a20] p-1 font-mono text-xs">
            {[3, 4, 5].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChangeOrder(m)}
                className={`rounded px-2.5 py-1 font-bold ${
                  tree.order === m
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-teal-100'
                }`}
              >
                M={m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onResetPreset}
            className="rounded-lg bg-teal-400 px-3.5 py-2 font-mono text-xs font-extrabold text-slate-950 hover:bg-teal-300"
          >
            LOAD PRESET (11 KEYS)
          </button>

          <button
            type="button"
            onClick={onClearTree}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-300 hover:border-slate-500"
          >
            EMPTY INDEX
          </button>
        </div>
      </div>

      <div className="mx-auto mt-4 grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-teal-950 bg-[#0e1a20] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Tree Height / Allocated Pages
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-teal-300">
            H={levels.length}{' '}
            <span className="text-xs font-normal text-slate-400">({totalPages} pages)</span>
          </div>
        </div>

        <div className="rounded-xl border border-teal-950 bg-[#0e1a20] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Indexed Leaf Tuples
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-amber-400">
            {totalIndexedKeys} keys{' '}
            <span className="text-xs font-normal text-slate-400">({leafNodes.length} leaves)</span>
          </div>
        </div>

        <div className="rounded-xl border border-teal-950 bg-[#0e1a20] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Leaf Page Splits
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-rose-400">
            {tree.stats.leafSplits} splits
          </div>
        </div>

        <div className="rounded-xl border border-teal-950 bg-[#0e1a20] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Internal Branch Splits
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-sky-400">
            {tree.stats.internalSplits} splits
          </div>
        </div>
      </div>
    </header>
  );
}
