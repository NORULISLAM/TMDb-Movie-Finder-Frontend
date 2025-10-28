import { Button } from "@/components/ui/button";
import { useId, type FormEventHandler } from "react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  ariaControlsId?: string;
  loading?: boolean;
};

const SearchBar = ({
  value,
  onChange,
  onSubmit,
  ariaControlsId,
  loading = false,
}: Props) => {
  const id = useId();
  const hintId = `${id}-hint`;

  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      role="search"
      aria-label="Movie search"
      onSubmit={handleSubmit}
      className="shadow-2xl rounded-2xl p-1 bg-card border border-indigo-600/50 focus-within:border-indigo-400 transition-all duration-300"
    >
      <label htmlFor={id} className="sr-only">
        Search movies
      </label>
      <div className="flex items-center">
        <div className="relative flex-1">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-indigo-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-3.5-3.5" />
          </svg>
          <input
            id={id}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder='Search for movies, e.g., "Cyberpunk"...'
            aria-describedby={hintId}
            aria-controls={ariaControlsId}
            aria-label="Search movies"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="none"
            className="h-14 w-full rounded-2xl bg-transparent pl-12 pr-28 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
        <Button
          type="submit"
          data-testid="search-submit"
          aria-label="Search"
          size="lg"
          disabled={!value.trim() || loading}
          className="ml-2 rounded-xl px-6 py-3"
        >
          {loading ? "Searching…" : "Search"}
        </Button>
      </div>
      <p id={hintId} className="mt-2 px-2 text-xs text-muted-foreground/80">
        Type a title and press Enter. Power users can paste a TMDB link.
      </p>
    </form>
  );
};

export default SearchBar;
