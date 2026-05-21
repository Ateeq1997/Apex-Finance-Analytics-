type Entity = {
  id: string;
  name: string;
  factor: number;
};

type EntitySwitcherProps = {
  entities: Entity[];
  value: string;
  onChange: (value: string) => void;
};

export function EntitySwitcher({ entities, value, onChange }: EntitySwitcherProps) {
  return (
    <div className="flex items-center gap-2">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Entity</p>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 min-w-[180px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {entities.map((entity) => (
          <option key={entity.id} value={entity.id}>
            {entity.name}
          </option>
        ))}
      </select>
    </div>
  );
}
