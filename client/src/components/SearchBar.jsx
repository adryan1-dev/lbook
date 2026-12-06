import { Search } from "./icons";

function SearchBar({ value, onChange }) {
  return (
    <label className="relative block w-full sm:max-w-72">
      <span className="sr-only">Buscar na biblioteca</span>
      <Search className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-ink-400" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar por título ou autor…"
        autoComplete="off"
        className="min-h-11 w-full border-0 border-b border-ink-900/15 bg-transparent py-2 pr-1 pl-6 text-base text-ink-900 transition-colors duration-150 ease-out placeholder:text-ink-400 hover:border-ink-900/35 focus:border-berry-600 focus:outline-none sm:text-sm"
      />
    </label>
  );
}

export default SearchBar;
