import { useEffect, useState } from "react";
import Squiggle from "@svg/Squiggle";
import { Book1, Briefcase, Gallery, Home2, Notepad2, Sms, type Icon } from "iconsax-react";
import Logo from "@svg/Logo";

type Section = { id: string; label: string; icon: Icon; mobile?: boolean };

const SECTIONS: Section[] = [
    { id: "home", label: "Home", icon: Home2 },
    { id: "about", label: "About", icon: Notepad2 },
    { id: "experience", label: "Experience", icon: Briefcase },
    { id: "portfolio", label: "Portfolio", icon: Gallery },
    { id: "education", label: "Education", icon: Book1 },
    { id: "contact", label: "Contact", icon: Sms },
];

const MOBILE_SECTIONS = SECTIONS.filter((s) => s.mobile !== false);

export default function Navbar() {
    const [active, setActive] = useState("home");
    const [scrolled, setScrolled] = useState(false);
    // Every section has a tab now; the lens still fades out if none matches.
    const activeIndex = MOBILE_SECTIONS.findIndex((s) => s.id === active);

    useEffect(() => {
        const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(
            (el): el is HTMLElement => el !== null
        );
        const observer = new IntersectionObserver(
            (entries) => {
                if (window.scrollY < 120) {
                    setActive("home");
                    return;
                }
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible[0]) setActive(visible[0].target.id);
            },
            { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.5, 1] }
        );
        els.forEach((el) => observer.observe(el));

        const onScroll = () => {
            if (window.scrollY < 120) setActive("home");
            setScrolled(window.scrollY > 24);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    return (
        <>
            {/* desktop — sticky pill: transparent at the top, condenses on scroll */}
            <nav
                className={[
                    "sticky top-4 z-40 mx-auto hidden h-14 items-center justify-between rounded-full border pr-3 pl-6 transition-all duration-300 ease-out md:flex",
                    scrolled
                        ? "w-[min(560px,calc(100%-28px))] border-white/10 bg-primary/70 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl"
                        : "w-[min(820px,calc(100%-32px))] border-transparent bg-transparent",
                ].join(" ")}
            >
                <a href="#home" aria-label="Home" className="shrink-0 transition-opacity hover:opacity-70">
                    <Logo className="h-7 w-auto" />
                </a>
                <div className="flex items-center gap-0.5 text-sm font-medium">
                    {SECTIONS.slice(1).map(({ id, label }) => (
                        <a
                            key={id}
                            href={`#${id}`}
                            className={`px-2.5 py-1.5 transition-colors ${active === id ? "text-white" : "text-snow/50 hover:text-white"
                                }`}
                        >
                            <span className="relative">
                                {label}
                                {active === id && (
                                    <Squiggle className="animate-wave-draw pointer-events-none absolute -bottom-2 left-0 h-2 w-full text-custom-purple" />
                                )}
                            </span>
                        </a>
                    ))}
                </div>
            </nav>

            {/* mobile — floating liquid-glass tab bar (styles: .glass-bar / .glass-lens in index.css).
                The lens is one column wide and moves by whole columns, gliding to the active tab;
                it fades out when no tab is active. */}
            <div className="fixed inset-x-3 bottom-(--tab-bar-bottom) z-40 md:hidden">
                <nav className="glass-bar relative rounded-full p-1.5">
                    <div
                        className="relative grid h-14"
                        style={{ gridTemplateColumns: `repeat(${MOBILE_SECTIONS.length}, minmax(0, 1fr))` }}
                    >
                        <span
                            aria-hidden
                            className="glass-lens pointer-events-none absolute inset-y-0 left-0 rounded-full"
                            style={{
                                width: `${100 / MOBILE_SECTIONS.length}%`,
                                transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`,
                                opacity: activeIndex < 0 ? 0 : 1,
                            }}
                        />
                        {MOBILE_SECTIONS.map(({ id, label, icon: TabIcon }) => {
                            const isActive = active === id;
                            return (
                                <a
                                    key={id}
                                    href={`#${id}`}
                                    aria-current={isActive ? "location" : undefined}
                                    className={`relative flex h-full flex-col items-center justify-center gap-1 px-0.5 text-center transition-[color,transform] duration-300 active:scale-90 ${isActive ? "text-custom-purple" : "text-snow/50"
                                        }`}
                                >
                                    <TabIcon
                                        size={21}
                                        variant={isActive ? "Bold" : "Linear"}
                                        color="currentColor"
                                        className={`transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isActive ? "scale-110" : ""}`}
                                    />
                                    <span className="text-[9.5px] leading-none font-semibold">{label}</span>
                                </a>
                            );
                        })}
                    </div>
                </nav>
            </div>
        </>
    );
}
