import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Search,
  XCircle,
} from 'lucide-react';
import {
  groupPortalClasses,
  PortalClass,
  PortalParticipant,
  TaskReviewStatus,
} from '../../services/portalTugasService';

const STATUS_BADGE_MAP: Record<
  TaskReviewStatus,
  {
    label: string;
    icon: typeof CheckCircle2;
    classes: string;
  }
> = {
  selesai: {
    label: 'Selesai',
    icon: CheckCircle2,
    classes:
      'bg-[#009342] text-white ring-[#009342]/40',
  },
  revisi: {
    label: 'Revisi',
    icon: AlertTriangle,
    classes:
      'bg-[#ca8a00] text-white ring-[#ca8a00]/40',
  },
  menunggu: {
    label: 'In Review',
    icon: Clock3,
    classes:
      'bg-[#efc200] text-[#2f2200] ring-[#efc200]/50',
  },
  belum: {
    label: 'Belum diisi',
    icon: XCircle,
    classes:
      'bg-[#d02b31] text-white ring-[#d02b31]/40',
  },
};

export function StatusBadge({
  kind,
  className = '',
  showIcon = true,
}: {
  kind: TaskReviewStatus;
  className?: string;
  showIcon?: boolean;
}) {
  const meta = STATUS_BADGE_MAP[kind] || STATUS_BADGE_MAP.belum;
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border-transparent px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide shadow-xs ring-1 ring-inset whitespace-nowrap shrink-0 ${meta.classes} ${className}`}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{meta.label}</span>
    </span>
  );
}

export function ClassGroupedSelect({
  id,
  classes,
  value,
  onValueChange,
  placeholder = 'Pilih kelas',
  disabled = false,
  allOption,
  emptyText = 'Belum ada kelas',
  buttonClassName = 'h-10',
}: {
  id?: string;
  classes: PortalClass[];
  value: string;
  onValueChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  allOption?: { value: string; label: string };
  emptyText?: string;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const grouped = useMemo(() => groupPortalClasses(classes), [classes]);
  const selectedClass = classes.find((c) => c.id === value);
  const displayLabel =
    allOption && value === allOption.value
      ? allOption.label
      : selectedClass?.name || placeholder;
  const hasSelection = Boolean(selectedClass || (allOption && value === allOption.value));

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handlePick = (nextValue: string) => {
    onValueChange(nextValue);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border border-[#dee6ed] bg-white px-3 text-left text-sm font-normal transition-colors hover:border-[#2b83f5]/60 focus-visible:outline-2 focus-visible:outline-[#2b83f5] disabled:cursor-not-allowed disabled:opacity-50 ${buttonClassName} ${
          hasSelection ? 'text-[#0f182b]' : 'text-[#677383]'
        }`}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#677383] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-40 mt-2 w-[min(32rem,calc(100vw-2rem))] max-h-[22rem] overflow-y-auto overscroll-contain rounded-xl border border-[#dee6ed] bg-white p-2.5 shadow-lg"
        >
          {allOption && (
            <button
              type="button"
              onClick={() => handlePick(allOption.value)}
              className={`mb-2 flex h-9 w-full items-center gap-2 rounded-lg border-b border-[#dee6ed] px-2.5 text-left text-sm font-medium transition-colors ${
                value === allOption.value
                  ? 'bg-[#e6effc] text-[#033877]'
                  : 'text-[#0f182b] hover:bg-[#eef2f7]'
              }`}
            >
              <Check
                className={`h-4 w-4 shrink-0 ${
                  value === allOption.value ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
              />
              <span>{allOption.label}</span>
            </button>
          )}

          {grouped.length === 0 ? (
            <p className="px-2 py-4 text-center text-sm text-[#677383]">
              {emptyText}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {grouped.map((group) => (
                <section
                  key={group.key}
                  className={`rounded-lg border border-[#dee6ed] p-2 ${
                    group.key === 'other' ? 'sm:col-span-2' : ''
                  }`}
                >
                  <h4 className="px-2 pb-1.5 text-xs font-semibold text-[#677383]">
                    {group.label}
                  </h4>
                  <div
                    className={`grid gap-1 ${
                      group.key === 'other' ? 'sm:grid-cols-2' : ''
                    }`}
                  >
                    {group.classes.map((cls) => {
                      const active = value === cls.id;
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => handlePick(cls.id)}
                          className={`flex h-9 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-medium transition-colors ${
                            active
                              ? 'bg-[#e6effc] text-[#033877]'
                              : 'text-[#0f182b] hover:bg-[#eef2f7]'
                          }`}
                        >
                          <Check
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'opacity-100 text-[#2b83f5]' : 'opacity-0'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{cls.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ParticipantSearchCombobox({
  id = 'nama',
  participants,
  value,
  onValueChange,
  disabled = false,
}: {
  id?: string;
  participants: PortalParticipant[];
  value: string;
  onValueChange: (participantId: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selected = participants.find((p) => p.id === value);
  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('id');
    if (!q) return participants;
    return participants.filter((p) =>
      p.fullName.toLocaleLowerCase('id').includes(q),
    );
  }, [participants, search]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => searchInputRef.current?.focus());

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setSearch('');
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls="submission-participants"
        disabled={disabled}
        onClick={() => {
          setOpen((prev) => !prev);
          if (open) setSearch('');
        }}
        className={`flex h-12 w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-[#dee6ed] bg-white px-3 text-left text-base font-normal transition-colors hover:border-[#2b83f5]/60 focus-visible:outline-2 focus-visible:outline-[#2b83f5] disabled:cursor-not-allowed disabled:opacity-50 ${
          selected ? 'text-[#0f182b]' : 'text-[#677383]'
        }`}
      >
        <span className="min-w-0 truncate">
          {selected?.fullName || (disabled ? 'Pilih kelas dulu' : 'Pilih nama Anda')}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#677383] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-2 w-full min-w-[260px] rounded-xl border border-[#dee6ed] bg-white p-2 shadow-lg">
          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#677383]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              aria-label="Cari nama taruna"
              placeholder="Cari nama..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#dee6ed] bg-[#fafcfe] pl-9 pr-3 text-sm text-[#0f182b] placeholder:text-[#677383] focus:border-[#2b83f5] focus:outline-none"
            />
          </div>

          <div
            id="submission-participants"
            role="listbox"
            aria-label="Nama taruna"
            className="max-h-60 overflow-y-auto overscroll-contain space-y-0.5"
          >
            {filtered.map((item) => {
              const active = item.id === value;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onValueChange(item.id);
                    setOpen(false);
                    setSearch('');
                  }}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[#e6effc] font-semibold text-[#033877]'
                      : 'text-[#0f182b] hover:bg-[#eef2f7]'
                  }`}
                >
                  <Check
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'opacity-100 text-[#2b83f5]' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">{item.fullName}</span>
                </button>
              );
            })}

            {filtered.length === 0 && (
              <p className="px-2 py-4 text-center text-sm text-[#677383]">
                Nama tidak ditemukan.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export interface MultiFilterOption {
  value: string;
  label: string;
}

export function StatusMultiFilter({
  options,
  selected,
  onChange,
  allLabel = 'Semua status',
}: {
  options: MultiFilterOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  allLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const toggleValue = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((x) => x !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const buttonText =
    selected.length === 0
      ? allLabel
      : selected.length === 1
        ? options.find((o) => o.value === selected[0])?.label || allLabel
        : `${selected.length} status dipilih`;

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        aria-label="Filter status"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-[#dee6ed] bg-white px-3 text-left text-sm transition-colors hover:border-[#2b83f5]/60 focus-visible:outline-2 focus-visible:outline-[#2b83f5] ${
          selected.length > 0 ? 'font-medium text-[#0f182b]' : 'font-normal text-[#677383]'
        }`}
      >
        <span className="truncate">{buttonText}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#677383] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-[#dee6ed] bg-white p-2 shadow-lg">
          <div className="space-y-1">
            {options.map((opt) => {
              const checked = selected.includes(opt.value);
              return (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm text-[#0f182b] hover:bg-[#e6effc]/60"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(opt.value)}
                    className="h-4 w-4 rounded border-[#dee6ed] accent-[#2b83f5]"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>

          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="mt-1.5 h-8 w-full rounded-lg text-xs font-semibold text-[#2b83f5] transition-colors hover:bg-[#e6effc]"
            >
              Hapus pilihan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
