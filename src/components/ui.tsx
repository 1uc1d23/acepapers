import { Link, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  ArrowUp,
  Moon,
  Heart,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  examBoards,
  qualifications,
  searchItems,
  sessions,
  subjects,
  years,
  type Subject,
} from "@/data/study-data";
import type { CatalogSubject, PaperSitting, SubjectPaper } from "@/data/catalog";

export function Button({
  className = "",
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost";
}) {
  const styles = {
    primary:
      "bg-primary text-primary-foreground hover:bg-primary/90",
    outline:
      "border border-border bg-card text-foreground hover:bg-muted",
    ghost:
      "text-foreground hover:bg-muted",
  };

  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${styles[variant]} ${className}`}
      {...props}
    />
  );
}

const THEME_STORAGE_KEY = "acepapers-theme";

// With no saved choice, the theme follows the device's light/dark setting.
export const themeInitScript = `(function(){var s=null;try{s=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)})()`;

function hasSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function syncThemeColor() {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      "content",
      document.documentElement.classList.contains("dark") ? "#1a1a1a" : "#f7f7f6",
    );
}

const HEADER_ICON_BUTTON = "size-10 !min-h-0 !px-0 rounded-md border border-border";

function ThemeToggle() {
  useEffect(() => {
    syncThemeColor();
    // Track the device setting live until the user picks a theme themselves.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (hasSavedTheme()) return;
      document.documentElement.classList.toggle("dark", e.matches);
      syncThemeColor();
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    syncThemeColor();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Storage can be blocked; the theme still applies until the page reloads.
    }
  };

  return (
    <Button
      variant="ghost"
      className={HEADER_ICON_BUTTON}
      aria-label="Toggle dark mode"
      onClick={toggle}
    >
      <Moon size={18} className="dark:hidden fill-current" />
      <Sun size={18} className="hidden dark:block fill-current" />
    </Button>
  );
}

const SUPPORT_URL = "https://ko-fi.com/luc1d23";

function SupportButton() {
  return (
    <a
      href={SUPPORT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Support AcePapers"
      className={`inline-flex items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${HEADER_ICON_BUTTON}`}
    >
      <Heart size={18} />
    </a>
  );
}

const NAV_ITEMS = [
  { label: "Past Papers", to: "/papers", menu: true },
  { label: "Bookmarks", to: "/bookmarks", menu: false },
] as const;

type NavItem = (typeof NAV_ITEMS)[number];

function isOnNavItem(item: NavItem, pathname: string) {
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

function DesktopNav() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false, slide: false });
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef(new Map<string, HTMLElement>());
  const [menuOpen, setMenuOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openMenu = () => {
    clearTimeout(closeTimer.current);
    setMenuOpen(true);
  };
  // A short delay lets the pointer cross the gap between the tab and the menu.
  const closeMenuSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenuOpen(false), 150);
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const activeLabel = NAV_ITEMS.find((item) => isOnNavItem(item, pathname))?.label;
  const activeLabelRef = useRef(activeLabel);
  activeLabelRef.current = activeLabel;

  // Slide only between tabs; coming back from a page without a tab, the pill pops in place.
  useLayoutEffect(() => {
    const link = activeLabel ? linkRefs.current.get(activeLabel) : undefined;
    setPill((current) =>
      link
        ? { left: link.offsetLeft, width: link.offsetWidth, visible: true, slide: current.visible }
        : { ...current, visible: false },
    );
  }, [activeLabel]);

  // Web fonts swapping in change the tab widths, so re-measure without animating.
  useEffect(() => {
    if (!navRef.current) return;
    const observer = new ResizeObserver(() => {
      const label = activeLabelRef.current;
      const link = label ? linkRefs.current.get(label) : undefined;
      if (!link) return;
      setPill({ left: link.offsetLeft, width: link.offsetWidth, visible: true, slide: false });
    });
    observer.observe(navRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <nav ref={navRef} className="relative hidden items-center gap-2 md:flex">
      <span
        aria-hidden
        className={`absolute inset-y-0 left-0 rounded-full bg-secondary duration-300 ease-bounce ${pill.slide ? "transition-[translate,width,scale,opacity]" : "transition-[scale,opacity]"
          } ${pill.visible ? "" : "scale-75 opacity-0"}`}
        style={{ translate: `${pill.left}px`, width: pill.width }}
      />
      {NAV_ITEMS.map((n) => !n.menu ? (
        <Link
          key={n.label}
          to={n.to}
          ref={(el) => {
            if (el) linkRefs.current.set(n.label, el);
            else linkRefs.current.delete(n.label);
          }}
          className="relative inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {n.label}
        </Link>
      ) : (
        <DropdownMenu key={n.label} modal={false} open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Link
              to={n.to}
              ref={(el) => {
                if (el) linkRefs.current.set(n.label, el);
                else linkRefs.current.delete(n.label);
              }}
              // Clicking navigates; the menu opens on hover instead of on press.
              onPointerDown={(e) => e.preventDefault()}
              onMouseEnter={openMenu}
              onMouseLeave={closeMenuSoon}
              className="group relative inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {n.label}
              <ChevronDown
                size={14}
                aria-hidden
                className="transition-transform duration-200 group-data-[state=open]:rotate-180"
              />
            </Link>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="center"
            sideOffset={8}
            className="min-w-52"
            onMouseEnter={openMenu}
            onMouseLeave={closeMenuSoon}
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            {qualifications.map((q) => (
              <DropdownMenuItem key={q.slug} asChild>
                <Link
                  to="/papers/$qualification"
                  params={{ qualification: q.slug }}
                  className="flex cursor-pointer items-center justify-between gap-4"
                >
                  {q.name}
                  <span className="text-xs text-muted-foreground">{q.board}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </nav>
  );
}

const PROGRESS_MIN_VISIBLE_MS = 250;
const PROGRESS_FADE_MS = 450;

function NavigationProgress() {
  const router = useRouter();
  const [run, setRun] = useState({ id: 0, state: "idle" as "idle" | "loading" | "done" });

  useEffect(() => {
    let startedAt: number | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const stopStart = router.subscribe("onBeforeNavigate", (e) => {
      if (!e.fromLocation || !e.pathChanged) return;
      clearTimeout(timer);
      startedAt = Date.now();
      setRun((r) => ({ id: r.id + 1, state: "loading" }));
    });

    const stopEnd = router.subscribe("onResolved", () => {
      if (startedAt === null) return;
      // Local data resolves instantly, so hold the bar long enough to be seen.
      const wait = Math.max(0, PROGRESS_MIN_VISIBLE_MS - (Date.now() - startedAt));
      startedAt = null;
      timer = setTimeout(() => {
        setRun((r) => ({ ...r, state: "done" }));
        timer = setTimeout(() => setRun((r) => ({ ...r, state: "idle" })), PROGRESS_FADE_MS);
      }, wait);
    });

    return () => {
      clearTimeout(timer);
      stopStart();
      stopEnd();
    };
  }, [router]);

  if (run.state === "idle") return null;

  return <div key={run.id} aria-hidden className="nav-progress" data-state={run.state} />;
}

export function SiteHeader() {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };

    window.addEventListener("keydown", fn);

    return () => window.removeEventListener("keydown", fn);
  }, []);

  return (
    <>
      <NavigationProgress />
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-serif text-xl font-bold"
          >
            <img src="/assets/logo.svg" alt="AcePapers" className="theme-invert h-6 w-auto"></img>
          </Link>

          <DesktopNav />

          <div className="flex items-center gap-2">
            <SupportButton />
            <ThemeToggle />
          </div>
        </div>

        {menu && (
          <nav className="border-t border-border px-5 py-3 md:hidden">
            {NAV_ITEMS.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                onClick={() => setMenu(false)}
                className="block py-3 text-sm"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <SearchCommand
        open={search}
        onClose={() => setSearch(false)}
      />
    </>
  );
}

export function SearchCommand({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const nav = useNavigate();

  const results = useMemo(
    () =>
      searchItems
        .filter((i) =>
          `${i.title} ${i.detail}`
            .toLowerCase()
            .includes(q.toLowerCase()),
        )
        .slice(0, 8),
    [q],
  );

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-overlay p-4 pt-[12vh]"
      onMouseDown={onClose}
    >
      <div
        className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-border bg-card shadow-elevated"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-5">
          <Search size={20} className="text-muted-foreground" />

          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
            }}
            placeholder="Search subjects..."
            className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />

          <Button
            variant="ghost"
            className="size-9 !px-0"
            onClick={onClose}
          >
            <X size={18} />
          </Button>
        </div>

        <div className="max-h-[55vh] overflow-auto p-2">
          {results.length ? (
            results.map((r) => (
              <button
                key={r.href}
                onClick={() => {
                  void nav({ to: r.href });
                  onClose();
                }}
                className="flex w-full items-center gap-4 rounded-md p-3 text-left hover:bg-muted"
              >
                <span className="grid size-10 place-items-center rounded-md bg-secondary">
                  <FileText size={18} />
                </span>

                <span className="flex-1">
                  <span className="block text-sm font-medium">
                    {r.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {r.detail}
                  </span>
                </span>

                <span className="text-[11px] uppercase text-muted-foreground">
                  {r.type}
                </span>

                <ChevronRight size={16} />
              </button>
            ))
          ) : (
            <div className="p-10 text-center text-sm text-muted-foreground">
              No resources found.
            </div>
          )}
        </div>

        <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
          Try “9701 chemistry” or “equilibrium”
        </div>
      </div>
    </div>
  );
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-inverse text-inverse-foreground">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-5 pt-12 pb-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-8 lg:px-8">
        <div>
          <Link
            to="/"
            className="text-3xl font-medium"
          >
            <img src="/assets/logo.svg" alt="AcePapers" className="h-9 w-auto invert brightness-0"></img>
          </Link>

          <p className="mt-3 max-w-xs text-sm leading-6 text-white/50">
            The fastest way to find past papers and topicals for your revision.
          </p>
          <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="mt-5 w-fit flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/20 hover:border-white/0">
            <Heart size={16} className="inline-block fill-current text-red-300" />
            Support
          </a>
        </div>

        <div>
          <p className="text-sm font-bold font-serif text-right">
            Boards
          </p>

          <div className="mt-4 grid gap-3 text-sm text-muted-foreground text-right">
            <Link to="/papers/igcse">IGCSE</Link>
          </div>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground text-right">
            <Link to="/papers/o-level">O Level</Link>
          </div>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground text-right">
            <Link to="/papers/a-level">AS/A Level</Link>
          </div>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground text-right">
            <Link to="/papers/gcse">GCSE</Link>
          </div>
        </div>

        <div>
          <p className="text-sm font-bold font-serif text-right">
            Explore
          </p>

          <div className="mt-4 grid gap-3 text-sm text-muted-foreground text-right">
            <Link to="/papers">Past papers</Link>
          </div>
        </div>

        <div>
          <p className="text-sm font-bold font-serif text-right">
            Your study
          </p>

          <div className="mt-4 grid gap-3 text-sm text-muted-foreground text-right">
            <Link to="/bookmarks">Bookmarks</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-5xl justify-between px-5 py-5 lg:px-8">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5">
            © 2026 AcePapers <span>·</span> By <a href="https://github.com/1uc1d23" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 transition-colors hover:text-white/90">
              <svg xmlns="http://w3.org" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg> Lucid
            </a>
          </span>
          <button
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
            onClick={scrollToTop}
          >
            <ArrowUp size={14} className="inline-block" />
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="max-w-3xl py-6 md:py-8">
      {eyebrow && (
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
          {eyebrow}
        </p>
      )}

      <h1 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
        {title}
      </h1>

      <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
        {subtitle}
      </p>
    </div>
  );
}

export function Breadcrumbs({
  items,
}: {
  items: { label: string; to?: string }[];
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="hidden md:flex flex-wrap items-center gap-2 pt-8 text-xs text-muted-foreground"
    >
      {items.map((item, i) => (
        <span
          key={item.label}
          className="flex items-center gap-2"
        >
          {i > 0 && <ChevronRight size={13} />}

          {item.to ? (
            <a
              href={item.to}
              className="hover:text-foreground"
            >
              {item.label}
            </a>
          ) : (
            <span className="text-foreground">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function SubjectCard({
  subject,
  topical = false,
  qualification = "a-level",
}: {
  subject: Subject;
  topical?: boolean;
  qualification?: string;
}) {
  const to = topical
    ? `/topicals/${subject.slug}`
    : `/papers/${qualification}/edexcel/${subject.slug}`;
  const SubjectIcon = subject.icon;

  return (
    <a
      href={to}
      className="group flex min-h-34 flex-col justify-between rounded-lg border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-soft"
    >
      <div className="flex items-start justify-between">

        <span className="inline-flex items-center gap-1.5 rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
          {subject.code}
        </span>
        <ArrowRight
          size={17}
          className="text-muted-foreground transition-transform group-hover:translate-x-1"
        />
      </div>

      <div>
        <h3 className="font-serif text-xl font-bold flex items-center gap-2 leading-tight">
          <SubjectIcon size={18} aria-hidden="true" />{subject.name}</h3>

        <p className="mt-2 text-xs font-medium text-muted-foreground/80">
          {topical
            ? `${subject.questions.toLocaleString()} questions`
            : `${subject.papers.toLocaleString()} papers`}
        </p>
      </div>
    </a>
  );
}

export function CatalogSubjectCard({ subject }: { subject: CatalogSubject }) {
  return (
    <Link
      to="/papers/$qualification/$board/$subject"
      params={{ qualification: subject.level, board: subject.boardSlug, subject: subject.slug }}
      className="group flex min-h-34 flex-col justify-between rounded-lg border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-soft"
    >
      <div className="flex items-start justify-between">
        <span className="inline-flex items-center gap-1.5 dark:bg-transparent dark:text-white/90 dark:border dark:border-white/20 rounded-full bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
          {subject.code}
        </span>
        <ArrowRight
          size={17}
          className="text-muted-foreground transition-transform group-hover:translate-x-1"
        />
      </div>

      <div>
        <h3 className="font-serif text-xl font-bold flex items-center gap-2 leading-tight">
          {subject.name}
        </h3>

        <p className="mt-2 text-xs font-medium text-muted-foreground/80">
          {subject.papers.toLocaleString()} papers
        </p>
      </div>
    </Link>
  );
}

const boardLogos: Record<string, string> = {
  Cambridge: "/assets/cambridge.png",
  AQA: "/assets/aqa.png",
};

export function QualificationCard({
  q,
}: {
  q: (typeof qualifications)[number];
}) {
  return (
    <a
      href={`/papers/${q.slug}`}
      className="group flex h-full flex-col justify-between rounded-lg border border-border bg-card p-6 transition-colors hover:bg-secondary"
    >

      <div className="flex flex-1 flex-col">
        <div className="mb-2 flex items-center gap-2">
          {boardLogos[q.board] && (
            <img
              src={boardLogos[q.board]}
              alt=""
              className="theme-invert h-5 w-auto object-contain"
            />
          )}
          <span className="font-serif text-md font-medium">
            {q.board.toUpperCase()}
          </span>
        </div>


        <h3 className="font-serif text-2xl font-bold">
          {q.name}
        </h3>

        <p className="mt-2 text-sm text-muted-foreground">
          {q.description}
        </p>

        <span className="mt-auto pt-4 inline-flex items-center gap-2 text-sm font-medium">
          Browse papers
          <ArrowRight
            size={15}
            className="transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </a>
  );
}


const filterOptions: Record<string, string[]> = {
  Qualification: qualifications.map((q) => q.name),
  "Exam board": examBoards,
  Subject: subjects.map((s) => s.name),
  Year: years.map(String),
  Session: sessions.map((s) => s.name),
  Difficulty: ["Foundation", "Standard", "Challenge"],
  Marks: ["1–3 marks", "4–6 marks", "7+ marks"],
  Paper: ["Paper 1", "Paper 2", "Paper 3", "Paper 4"],
};

function FilterSelect({
  label,
  value: controlledValue,
  onValueChange,
}: {
  label: string;
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  const [internalValue, setInternalValue] = useState("all");
  const value = controlledValue ?? internalValue;
  const setValue = onValueChange ?? setInternalValue;
  const options = filterOptions[label] ?? [];
  const allLabel = label === "Year" ? "All years" : `All ${label.toLowerCase()}s`;

  return (
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger aria-label={label} className="w-auto min-w-40 shrink-0">
        <span className="text-muted-foreground">{label}:</span>
        <span className="flex-1 text-left">
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent align="start">
        <SelectItem value="all">{allLabel}</SelectItem>
        {options.length > 0 && <SelectSeparator />}
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FilterBar({
  labels = [
    "Qualification",
    "Exam board",
    "Subject",
    "Year",
  ],
}: {
  labels?: string[];
}) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
      {labels.map((l) => (
        <FilterSelect key={l} label={l} />
      ))}
    </div>
  );
}

function PaperDocumentLink({
  id,
  kind,
  label,
}: {
  id: string | null;
  kind: "QP" | "MS";
  label: string;
}) {
  if (!id) return <span className="text-muted-foreground">—</span>;

  return (
    <Link
      to="/paper/$id"
      params={{ id }}
      aria-label={label}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs font-medium transition-colors hover:bg-muted sm:px-3"
    >
      <span>{kind}</span>
      <ExternalLink size={13} className="hidden sm:block" />
    </Link>
  );
}

export function PaperAccordion({ papers }: { papers: SubjectPaper[] }) {
  const [year, setYear] = useState("all");
  const [session, setSession] = useState("all");

  return (
    <>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
        <FilterSelect label="Year" value={year} onValueChange={setYear} />
        <FilterSelect label="Session" value={session} onValueChange={setSession} />
      </div>

      <Accordion
        type="multiple"
        defaultValue={papers.slice(0, 1).map((p) => p.key)}
        className="mt-6 grid gap-3"
      >
        {papers.map((paper) => {
          const sittings = paper.sittings.filter(
            (s) =>
              (year === "all" || String(s.year) === year) &&
              (session === "all" || s.session.name === session),
          );

          return (
            <AccordionItem
              key={paper.key}
              value={paper.key}
              className="overflow-hidden rounded-lg border border-border bg-card"
            >
              <AccordionTrigger className="gap-4 px-5 py-4 transition-colors hover:bg-secondary/60 hover:no-underline">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                  <span className="font-serif text-lg font-bold">
                    {paper.label}
                  </span>
                  <span className="text-sm font-normal text-muted-foreground">
                    {paper.title}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-normal text-muted-foreground">
                  {sittings.length} papers
                </span>
              </AccordionTrigger>

              <AccordionContent className="border-t border-border pb-0">
                <table className="w-full text-left text-sm tabular-nums">
                  <thead className="text-xs text-muted-foreground">
                    <tr className="border-b border-border">
                      <th scope="col" className="px-5 py-3 font-medium">Session</th>
                      <th scope="col" className="px-2 py-3 font-medium text-center">Year</th>
                      <th scope="col" className="px-2 py-3 font-medium text-center">
                        <span className="sm:hidden">Var.</span>
                        <span className="hidden sm:inline">Variant</span>
                      </th>
                      <th scope="col" className="px-2 py-3 font-medium text-center">
                        <span className="sm:hidden">QP</span>
                        <span className="hidden sm:inline">Question paper</span>
                      </th>
                      <th scope="col" className="px-2 py-3 font-medium text-center">
                        <span className="sm:hidden">MS</span>
                        <span className="hidden sm:inline">Mark scheme</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sittings.map((s, i) => {
                      const sitting = `${s.code}, ${s.session.name} ${s.year}`;
                      const inSessionGroup = (other?: PaperSitting) =>
                        other?.session.slug === s.session.slug && other.year === s.year;
                      const startsSessionGroup = !inSessionGroup(sittings[i - 1]);
                      let sessionRowSpan = 1;
                      while (inSessionGroup(sittings[i + sessionRowSpan])) {
                        sessionRowSpan++;
                      }

                      return (
                        <tr
                          key={s.questionPaperId ?? s.markSchemeId}
                          className="border-b border-border last:border-b-0 even:bg-secondary/30"
                        >
                          {startsSessionGroup && (
                            <td rowSpan={sessionRowSpan} className="bg-card px-5 py-2.5 border-r border-border font-semibold text-lg w-full font-serif">
                              <span className="sm:hidden">{s.session.shortName}</span>
                              <span className="hidden sm:inline">{s.session.name}</span>
                            </td>
                          )}
                          <td className="px-10 py-2.5">{s.year}</td>
                          <td className="px-10 py-2.5 text-center">{s.variant ?? "—"}</td>
                          <td className="px-10 py-2.5">
                            <PaperDocumentLink id={s.questionPaperId} kind="QP" label={`View question paper ${sitting}`} />
                          </td>
                          <td className="px-10 py-2.5">
                            <PaperDocumentLink id={s.markSchemeId} kind="MS" label={`View mark scheme ${sitting}`} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </>
  );
}

export function BookmarkButton({
  id,
  label = "Bookmark",
}: {
  id: string;
  label?: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(
      JSON.parse(
        localStorage.getItem("studyy-bookmarks") || "[]",
      ).includes(id),
    );
  }, [id]);

  const toggle = () => {
    const all: string[] = JSON.parse(
      localStorage.getItem("studyy-bookmarks") || "[]",
    );

    const next = all.includes(id)
      ? all.filter((x) => x !== id)
      : [...all, id];

    localStorage.setItem(
      "studyy-bookmarks",
      JSON.stringify(next),
    );

    setSaved(next.includes(id));
  };

  return (
    <Button variant="outline" onClick={toggle}>
      <Bookmark
        size={16}
        fill={saved ? "currentColor" : "none"}
      />
      {saved ? "Saved" : label}
    </Button>
  );
}

export function SectionTitle({
  title,
  link,
}: {
  title: string;
  link?: ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="font-serif text-2xl font-bold md:text-3xl">
        {title}
      </h2>

      {link}
    </div>
  );
}

export {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Search,
};
