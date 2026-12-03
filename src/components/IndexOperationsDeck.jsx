import { useState } from 'react';

export function IndexOperationsDeck({
  onInsertKey,
  onInsertRandomBurst,
  onSearchKey,
  onRangeScan,
}) {
  const [keyInput, setKeyInput] = useState('48');
  const [valInput, setValInput] = useState('tuple@blk_192');
  const [searchInput, setSearchInput] = useState('42');
  const [rangeLow, setRangeLow] = useState('20');
  const [rangeHigh, setRangeHigh] = useState('65');

  const handleInsertSubmit = (e) => {
    e.preventDefault();
    const num = Number(keyInput);
    if (!Number.isFinite(num)) return;
    onInsertKey(num, valInput);
    const nextSuggested = Math.floor(Math.random() * 98) + 1;
    setKeyInput(String(nextSuggested));
    setValInput(`tuple@blk_${nextSuggested * 4}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearchKey(Number(searchInput));
  };

  const handleRangeSubmit = (e) => {
    e.preventDefault();
    onRangeScan(Number(rangeLow), Number(rangeHigh));
  };

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-teal-950 bg-[#0e1a20] p-5">
      <div className="border-b border-teal-950 pb-3">
        <h2 className="text-sm font-bold tracking-wide text-teal-50 uppercase">
          B+ Tree Index Operations
        </h2>
        <p className="text-xs text-slate-400">
          Insert keys to trigger page splits, trace root-to-leaf lookups, or execute range scans
        </p>
      </div>

      {/* Insert Key Form */}
      <form
        onSubmit={handleInsertSubmit}
        className="space-y-2.5 rounded-lg border border-teal-950 bg-[#060d10] p-3.5 text-xs"
      >
        <div className="font-mono text-[11px] font-bold text-amber-400 uppercase">
          1. Insert Key / Tuple Pointer
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Integer key"
            required
            className="rounded-lg border border-teal-900 bg-[#0e1a20] px-3 py-2 font-mono text-xs text-teal-50"
          />
          <input
            type="text"
            value={valInput}
            onChange={(e) => setValInput(e.target.value)}
            placeholder="Tuple pointer"
            className="rounded-lg border border-teal-900 bg-[#0e1a20] px-3 py-2 font-mono text-xs text-teal-50"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="submit"
            className="rounded-lg bg-amber-400 py-2 font-mono text-xs font-extrabold text-slate-950 hover:bg-amber-300"
          >
            INSERT KEY
          </button>
          <button
            type="button"
            onClick={onInsertRandomBurst}
            className="rounded-lg border border-amber-400/50 bg-amber-400/15 py-2 font-mono text-xs font-bold text-amber-300 hover:bg-amber-400/25"
          >
            + INSERT 4 RANDOM
          </button>
        </div>
      </form>

      {/* Point Lookup Trace Form */}
      <form
        onSubmit={handleSearchSubmit}
        className="space-y-2.5 rounded-lg border border-teal-950 bg-[#060d10] p-3.5 text-xs"
      >
        <div className="font-mono text-[11px] font-bold text-rose-400 uppercase">
          2. Point Lookup Path Trace (WHERE id = ?)
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            required
            className="flex-1 rounded-lg border border-teal-900 bg-[#0e1a20] px-3 py-2 font-mono text-xs text-teal-50"
          />
          <button
            type="submit"
            className="rounded-lg bg-rose-500 px-4 py-2 font-mono text-xs font-extrabold text-white hover:bg-rose-400"
          >
            TRACE LOOKUP
          </button>
        </div>
      </form>

      {/* Range Scan Form */}
      <form
        onSubmit={handleRangeSubmit}
        className="space-y-2.5 rounded-lg border border-teal-950 bg-[#060d10] p-3.5 text-xs"
      >
        <div className="font-mono text-[11px] font-bold text-teal-300 uppercase">
          3. Leaf Sibling Range Scan (BETWEEN low AND high)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={rangeLow}
            onChange={(e) => setRangeLow(e.target.value)}
            required
            className="rounded-lg border border-teal-900 bg-[#0e1a20] px-3 py-2 font-mono text-xs text-teal-50"
          />
          <input
            type="number"
            value={rangeHigh}
            onChange={(e) => setRangeHigh(e.target.value)}
            required
            className="rounded-lg border border-teal-900 bg-[#0e1a20] px-3 py-2 font-mono text-xs text-teal-50"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-teal-400 py-2 font-mono text-xs font-extrabold text-slate-950 hover:bg-teal-300"
        >
          EXECUTE LEAF POINTER SCAN
        </button>
      </form>
    </section>
  );
}
