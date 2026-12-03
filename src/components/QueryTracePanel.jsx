export function QueryTracePanel({ searchTrace, rangeResult }) {
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <section className="rounded-xl border border-teal-950 bg-[#0e1a20] p-5 xl:col-span-6">
        <div className="mb-3 flex items-center justify-between border-b border-teal-950 pb-3">
          <h2 className="text-sm font-bold tracking-wide text-teal-50 uppercase">
            Root-to-Leaf Lookup Trace
          </h2>
          {searchTrace && (
            <span
              className={`font-mono text-xs font-bold ${
                searchTrace.found ? 'text-teal-300' : 'text-rose-400'
              }`}
            >
              {searchTrace.found ? 'INDEX HIT' : 'KEY MISS'} ({searchTrace.comparisons} cmps)
            </span>
          )}
        </div>

        {!searchTrace ? (
          <p className="text-xs text-slate-400">
            Run a point lookup to inspect page traversal hops and key comparisons.
          </p>
        ) : (
          <div className="space-y-2.5 font-mono text-xs">
            <div className="rounded-lg border border-teal-950 bg-[#060d10] p-3">
              <span className="text-slate-400">Page Hop Path: </span>
              <span className="font-bold text-rose-400">
                {searchTrace.visitedPageIds.join(' -> ')}
              </span>
            </div>
            <div className="rounded-lg border border-teal-950 bg-[#060d10] p-3">
              <span className="text-slate-400">Result Tuple: </span>
              <span className="text-teal-200">
                {searchTrace.found
                  ? `key=${searchTrace.key} => ${searchTrace.value} (on ${searchTrace.leafPageId})`
                  : `Key ${searchTrace.key} not present on leaf ${searchTrace.leafPageId}`}
              </span>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-teal-950 bg-[#0e1a20] p-5 xl:col-span-6">
        <div className="mb-3 flex items-center justify-between border-b border-teal-950 pb-3">
          <h2 className="text-sm font-bold tracking-wide text-teal-50 uppercase">
            Sequential Leaf Range-Scan Output
          </h2>
          {rangeResult && (
            <span className="font-mono text-xs text-amber-300">
              {rangeResult.matchedEntries.length} rows across {rangeResult.visitedLeafIds.length} leaves
            </span>
          )}
        </div>

        {!rangeResult ? (
          <p className="text-xs text-slate-400">
            Execute a range scan to traverse horizontal leaf pointers without re-descending from the root.
          </p>
        ) : (
          <div className="space-y-2 font-mono text-xs">
            <div className="text-slate-400">
              Leaf Chain Traversed:{' '}
              <span className="text-teal-300">
                {rangeResult.visitedLeafIds.join(' -> ') || 'None'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {rangeResult.matchedEntries.map((item) => (
                <span
                  key={item.key}
                  className="rounded border border-teal-500/40 bg-teal-500/15 px-2 py-1 text-[11px] text-teal-100"
                >
                  {item.key}: {item.value}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
