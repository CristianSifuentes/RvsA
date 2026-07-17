// Controlled component: the input's value lives in React state, and every
// keystroke round-trips through it. React makes two-way binding EXPLICIT —
// value down, onChange up. Angular's [(ngModel)] is the same loop written as
// one banana-in-a-box; Reactive Forms move the state into a FormControl class.
//
// Props here are plain function arguments — data down, callbacks up.
// The Angular twin uses @Input() for `value` and @Output() EventEmitter for
// the change, which is the same contract with framework-blessed syntax.

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <input
      className="search"
      type="search"
      placeholder="Search books… (debounced 300ms)"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search books"
    />
  );
}
