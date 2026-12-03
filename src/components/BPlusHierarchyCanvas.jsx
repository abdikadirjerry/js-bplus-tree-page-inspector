export function BPlusHierarchyCanvas({
  levels,
  order,
  highlightedPageIds,
  highlightedKey,
}) {
  const highlightSet = new Set(highlightedPageIds);

  return (
    <section className="rounded-xl border border-teal-950 bg-[#0e1a20] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-teal-950 pb-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-teal-50 uppercase">
            B+ Tree Page Buffer Layout (Internal Routers vs. Linked Leaf Pages)
          </h2>
          <p className="text-xs text-slate-400">
            Max {order - 1} keys per page (splits on {order}th key). Leaf pages link horizontally via{' '}
            <code className="text-teal-300">nextLeafId</code>.
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-amber-400">■ INTERNAL ROUTER</span>
          <span className="text-teal-300">■ LEAF DATA PAGE</span>
          <span className="text-rose-400">■ ACTIVE PROBE PATH</span>
        </div>
      </div>

      <div className="space-y-5 overflow-x-auto pb-2">
        {levels.map((nodes, levelIdx) => {
          const isLeafLevel = nodes[0]?.isLeaf ?? false;
          return (
            <div key={levelIdx} className="space-y-1.5">
              <div className="font-mono text-[11px] font-bold text-slate-400 uppercase">
                Level {levelIdx} —{' '}
                {isLeafLevel
                  ? 'Leaf Data Pages (Doubly/Singly Linked Sequential Scan Layer)'
                  : levelIdx === 0
                  ? 'Root Routing Page'
                  : 'Internal Branch Pages'}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {nodes.map((node) => {
                  const isActive = highlightSet.has(node.pageId);
                  return (
                    <div key={node.pageId} className="flex items-center gap-2">
                      <div
                        className={`rounded-xl border-2 p-3 transition ${
                          isActive
                            ? 'border-rose-400 bg-rose-500/15 shadow-lg shadow-rose-950/50'
                            : node.isLeaf
                            ? 'border-teal-500/50 bg-[#060d10]'
                            : 'border-amber-400/50 bg-[#060d10]'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-4 font-mono text-[10px]">
                          <span
                            className={
                              node.isLeaf ? 'font-bold text-teal-300' : 'font-bold text-amber-400'
                            }
                          >
                            {node.pageId}
                          </span>
                          <span className="text-slate-500">
                            {node.keys.length}/{order - 1} slots
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 font-mono">
                          {node.keys.length === 0 ? (
                            <span className="rounded bg-slate-900 px-3 py-1.5 text-xs text-slate-500">
                              [empty page]
                            </span>
                          ) : (
                            node.keys.map((k, i) => {
                              const isTargetKey = highlightedKey === k;
                              return (
                                <div
                                  key={`${node.pageId}-${k}`}
                                  className={`rounded px-2.5 py-1.5 text-center ${
                                    isTargetKey
                                      ? 'bg-rose-500 text-white font-extrabold'
                                      : node.isLeaf
                                      ? 'bg-teal-500/20 text-teal-100'
                                      : 'bg-amber-400/20 text-amber-200'
                                  }`}
                                >
                                  <div className="text-xs font-bold">{k}</div>
                                  {node.isLeaf && (
                                    <div className="text-[9px] text-teal-300/80">
                                      {node.values[i]}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {node.isLeaf && node.nextLeafId && (
                        <span
                          className="font-mono text-xs font-extrabold text-teal-400"
                          title={`nextLeafId -> ${node.nextLeafId}`}
                        >
                          ──▶
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
