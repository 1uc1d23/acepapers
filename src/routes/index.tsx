import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Search, SquareLibrary, Book, Bookmark, FlaskConical  } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
    QualificationCard,
    SearchCommand,
    SectionTitle,
} from "@/components/ui";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { qualifications } from "@/data/study-data";

const steps = [
    {
        title: "Search papers",
        image: "/assets/doodle_1.png",
        body: "Pick your qualification and subject, then filter by year, session, and paper variant. Every question paper sits right next to its mark scheme, so you never waste time hunting for the right file.",
    },
    {
        title: "Solve papers",
        image: "/assets/doodle_2.png",
        body: "Work through full papers under timed conditions, or drill into questions to target the areas you find hardest. Practising real exam questions is the fastest way to build confidence.",
    },
    {
        title: "Mark yourself",
        image: "/assets/doodle_3.png",
        body: "Check your answers against the official mark scheme, see exactly where marks are won and lost, and note what to revisit. Each paper you mark sharpens your exam technique.",
    },
];

export const Route = createFileRoute("/")({
    head: () => ({
        meta: [
            {
                title: "AcePapers — Past papers, without the digging",
            },
            {
                name: "description",
                content:
                    "Find past papers, mark schemes, questions, and revision resources in one calm, organized place.",
            },
            {
                property: "og:title",
                content: "AcePapers — Past papers, without the digging",
            },
            {
                property: "og:description",
                content:
                    "A modern study platform for past papers and focused revision.",
            },
            {
                property: "og:type",
                content: "website",
            },
            {
                name: "twitter:card",
                content: "summary_large_image",
            },
        ],
    }),

    component: Home,
});

const previewPapers = [
    "0620_s24_qp_43",
    "0620_s24_ms_43",
    "2210_s23_gt",
    "7115_w23_in_22",
    "0610_w24_qp_42",
    "9706_s23_qp_32",
    "9700_w19_ms_42",
    "WCH11_01A",
    "9701_s24_gt"
];

// Base rotation speed (radians/second) the wheel settles back to after a spin.
const WHEEL_BASE_SPEED = 0.12;
// How quickly a fling's velocity eases back to the base speed (higher = faster).
const WHEEL_FRICTION = 1.4;
const WHEEL_CARD_WIDTH = 250;
// Radius relative to the hero size; larger = flatter arc and tighter spacing between cards.
const WHEEL_RADIUS_SCALE = 1.1;

function wrapAngle(a: number) {
    return Math.atan2(Math.sin(a), Math.cos(a));
}

function PaperWheel() {
    const containerRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
    const [dragging, setDragging] = useState(false);

    // Mutable animation state lives in a ref so the rAF loop never re-renders React.
    const state = useRef({
        angle: 0,
        velocity: WHEEL_BASE_SPEED,
        direction: 1,
        dragging: false,
        lastPointerAngle: 0,
        lastTime: 0,
        cx: 0,
        cy: 0,
        radius: 0,
    });

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        const s = state.current;
        const count = previewPapers.length;
        const step = (Math.PI * 2) / count;

        const measure = () => {
            const { width, height } = container.getBoundingClientRect();
            // The leftmost point of the circle stays fixed; the centre is pushed far past the
            // right edge of the page so only a gentle arc of its left side shows.
            const frontX = WHEEL_CARD_WIDTH / 2 + 40;
            s.radius = Math.max(width, height) * WHEEL_RADIUS_SCALE;
            s.cx = frontX + s.radius;
            s.cy = height / 2;
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(container);

        const render = () => {
            for (let i = 0; i < count; i++) {
                const card = cardRefs.current[i];
                if (!card) continue;
                // Angle PI is the leftmost point of the circle (the "front" of the wheel).
                const theta = Math.PI + s.angle + i * step;
                const fromFront = wrapAngle(theta - Math.PI);
                const facing = Math.max(0, Math.cos(fromFront));
                const x = s.cx + s.radius * Math.cos(theta);
                const y = s.cy + s.radius * Math.sin(theta);
                const scale = 0.85 + 0.15 * facing;

                card.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${fromFront}rad) scale(${scale})`;
                card.style.opacity = facing > 0 ? String(0.12 + 0.88 * facing * facing) : "0";
                card.style.zIndex = String(Math.round(facing * 100));
            }
        };

        let frame = 0;
        let prev = performance.now();
        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - prev) / 1000);
            prev = now;

            if (!s.dragging) {
                const target = reduceMotion ? 0 : WHEEL_BASE_SPEED * s.direction;
                s.velocity += (target - s.velocity) * (1 - Math.exp(-dt * WHEEL_FRICTION));
                s.angle += s.velocity * dt;
            }

            render();
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, []);

    const pointerAngle = (e: React.PointerEvent) => {
        const rect = containerRef.current!.getBoundingClientRect();
        const s = state.current;
        return Math.atan2(
            e.clientY - rect.top - s.cy,
            e.clientX - rect.left - s.cx,
        );
    };

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        const s = state.current;
        e.currentTarget.setPointerCapture(e.pointerId);
        s.dragging = true;
        s.velocity = 0;
        s.lastPointerAngle = pointerAngle(e);
        s.lastTime = performance.now();
        setDragging(true);
    };

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const s = state.current;
        if (!s.dragging) return;
        const a = pointerAngle(e);
        const delta = wrapAngle(a - s.lastPointerAngle);
        const now = performance.now();
        const dt = Math.max(0.001, (now - s.lastTime) / 1000);

        s.angle += delta;
        // Smooth the measured velocity so a fling reflects the last few moves, not one jittery frame.
        s.velocity = s.velocity * 0.6 + (delta / dt) * 0.4;
        s.lastPointerAngle = a;
        s.lastTime = now;
    };

    const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        const s = state.current;
        if (!s.dragging) return;
        e.currentTarget.releasePointerCapture(e.pointerId);
        s.dragging = false;
        // A pause before letting go means no fling.
        if (performance.now() - s.lastTime > 80) s.velocity = 0;
        // Keep turning the way the user last spun it.
        if (Math.abs(s.velocity) > 0.01) s.direction = Math.sign(s.velocity);
        setDragging(false);
    };

    return (
        <div
            ref={containerRef}
            aria-hidden
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className={`absolute inset-y-0 right-0 isolate hidden w-[42%] touch-none select-none lg:block ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        >
            {previewPapers.map((name, i) => (
                <div
                    key={name}
                    ref={(el) => {
                        cardRefs.current[i] = el;
                    }}
                    className="absolute top-0 left-0 opacity-0 will-change-transform"
                    style={{ width: WHEEL_CARD_WIDTH }}
                >
                    <img
                        src={`/assets/${name}.webp`}
                        alt=""
                        draggable={false}
                        className="aspect-[1240/1754] w-full rounded-lg border border-border bg-card object-cover object-top shadow-soft"
                    />
                    <span className="mt-2 block text-center text-xs text-muted-foreground">
                        {name}
                    </span>
                </div>
            ))}
        </div>
    );
}

function Home() {
    const [search, setSearch] = useState(false);

    return (
        <main><section className="relative overflow-hidden">
            <div className="page-shell grid min-h-[620px] items-center gap-12 py-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="max-w-4xl">
                <h1 className="max-w-4xl font-serif text-5xl leading-[1.12] font-medium md:text-5xl">
                    Every past paper,
                    <br />
                    at your{" "}
                    <span className="relative inline-block px-2">
                        <img src="/assets/underline.png"
                            className="theme-invert absolute top-full select-none -mt-7 opacity-50 inset-0 -z-10 scale-y-[0.5] h-full w-full object-contain"
                        />
                        fingertips.
                    </span>
                </h1>
                <p className="mt-7 max-w-2xl text-md font-medium text-muted-foreground">
                    Find past papers, mark schemes, and revision
                    resources in one place.
                </p>

                <button
                    onClick={() => setSearch(true)}
                    className="mt-10 flex h-12 w-full max-w-2xl items-center gap-4 rounded-2xl border border-border bg-card px-5 text-left shadow-soft transition-all"
                >
                    <Search className="text-muted-foreground" size={20} />

                    <span className="flex-1 text-muted-foreground">
                        Search subjects, papers...
                    </span>
                </button>

                <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2 text-sm font-medium">
                    <Link to="/papers" className="hover:bg-foreground/5 border border-border rounded-full px-3 py-1.5 inline-flex items-center gap-1">
                    <SquareLibrary size={16} className="mr-1 inline-block opacity-70" />
                        Past Papers
                    </Link>

                    <Link to="/bookmarks" className="hover:bg-foreground/5 border border-border rounded-full px-3 py-1.5 inline-flex items-center gap-1">
                    <Bookmark size={16} className="mr-1 inline-block opacity-70" />
                        My Bookmarks
                    </Link>
                </div>
            </div>

            </div>
            <PaperWheel />
        </section>

            <SearchCommand
                open={search}
                onClose={() => setSearch(false)}
            />

            <section className="border-y border-border py-20">
                <Carousel className="page-shell" opts={{ align: "start" }}>
                    <SectionTitle
                        title="Choose your qualification"
                        link={
                            <div className="flex gap-2">
                                <CarouselPrevious className="static translate-y-0" />
                                <CarouselNext className="static translate-y-0" />
                            </div>
                        }
                    />

                    <CarouselContent>
                        {qualifications.map((q) => (
                            <CarouselItem key={q.slug} className="md:basis-1/2 lg:basis-1/4">
                                <QualificationCard q={q} />
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            </section>

            <section className="page-shell py-20">
                <SectionTitle title="How it works" />

                <div className="mt-28 grid gap-y-24 gap-x-6 md:grid-cols-3">
                    {steps.map((step, i) => (
                        <div
                            key={step.title}
                            className="relative flex flex-col rounded-lg border border-border bg-card px-7 pt-10 pb-8 text-center shadow-soft"
                        >
                            <img
                                src={step.image}
                                alt=""
                                aria-hidden
                                className="absolute top-0 left-1/2 h-28 w-auto -translate-x-1/2 -translate-y-49/60 select-none mix-blend-multiply theme-invert dark:mix-blend-normal"
                            />
                            <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                                Step {i + 1}
                            </span>
                            <h3 className="mt-2 font-serif text-2xl font-bold">
                                {step.title}
                            </h3>
                            <p className="mt-4 leading-6 text-sm text-muted-foreground">
                                {step.body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="page-shell">
                <div className="flex min-h-[400px] items-center justify-center overflow-hidden rounded-lg bg-inverse text-inverse-foreground">
                    <div className="p-8 text-center md:p-12">
                        <img
                            src="/assets/get-started.svg"
                            alt="Get started"
                            className="mx-auto"
                        />

                        <h2 className="mt-5 font-serif text-3xl leading-tight font-bold md:text-4xl">
                            What are you waiting for?
                        </h2>

                        <p className="mx-auto mt-1 max-w-xl leading-7 opacity-70">
                            Start solving past papers and practice questions for yourself.
                        </p>

                        <Link
                            to="/papers"
                            className="mt-6 inline-flex items-center gap-2 rounded-md bg-inverse-foreground px-5 py-3 text-sm font-medium text-inverse transition-colors hover:bg-inverse-foreground/90"
                        >
                            Get Started
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

        </main>
    );
}
