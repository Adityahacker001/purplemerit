import {
    Asterisk,
    Globe,
    CalendarDays,
    Clock,
    Settings,
    UserRound,
    ArrowUpRight
} from "lucide-react";

export default function ProductPreview() {

    const navigation = [
        { label: "My website", icon: Globe },
        { label: "Bookings", icon: CalendarDays },
        { label: "Availability", icon: Clock },
        { label: "Settings", icon: Settings }
    ];

    return (
       <div className="flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#E6E9E0] px-4 py-6 sm:aspect-[2.16/1] md:px-12 md:py-8 lg:px-16">

            <div className="w-full max-w-[1280px] overflow-hidden rounded-xl border border-black/10 bg-white text-left shadow-2xl">
                {/* Browser header */}
                <div className="flex h-12 items-center gap-2 border-b border-neutral-200 px-5">

                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-2 w-2 rounded-full bg-neutral-300"
                        />
                    ))}

                    <span className="mx-auto text-[10px] text-neutral-400">
                        forma.studio
                    </span>

                </div>

                <div className="flex min-h-[300px]">

                    {/* Sidebar */}
                    <aside className="hidden w-64 shrink-0 border-r border-neutral-200 bg-[#F7F8F4] p-6 md:block">
                        <div className="mb-8 flex items-center gap-1">
                            <Asterisk size={25} strokeWidth={3} />

                            <span className="text-xl font-bold tracking-tighter">
                                forma.
                            </span>
                        </div>

                        <div className="space-y-2">

                            {navigation.map((item, index) => (
                                <div
                                    key={item.label}
                                    className={`flex items-center gap-3 rounded-md px-3 py-3 text-xs ${
                                        index === 0
                                            ? "bg-[#E1E6D9] font-medium text-[#303B28]"
                                            : "text-neutral-500"
                                    }`}
                                >
                                    <item.icon size={15} />

                                    {item.label}
                                </div>
                            ))}

                        </div>

                    </aside>

                    {/* Main content */}
                    <div className="min-w-0 flex-1 p-5 md:p-9">

                        <div className="flex items-center justify-between gap-2">

                            <div>
                                <h2 className="text-sm font-semibold md:text-lg">
                                    Your personal website
                                </h2>

                                <p className="mt-1 text-[10px] text-neutral-500 md:text-xs">
                                    A little corner of the internet, made yours.
                                </p>
                            </div>

                            <span className="hidden items-center gap-1 rounded-md border px-3 py-2 text-xs sm:flex">
                                Preview
                                <ArrowUpRight size={12} />
                            </span>

                        </div>

                        {/* Creator website */}
                        <div className="mt-5 flex flex-col items-center rounded-md bg-[#E6E9E0] px-4 py-7 text-center md:py-10">

                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#A8B49D] text-white md:h-20 md:w-20">
                                <UserRound size={34} strokeWidth={1.5} />
                            </div>

                            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#303B28] md:text-3xl">
                                Alex Morgan
                            </h3>

                            <p className="mt-2 text-xs text-[#65705D]">
                                Independent creative & consultant
                            </p>

                            <p className="mt-3 max-w-xs text-[11px] leading-relaxed text-[#65705D]">
                                Helping ambitious people bring their
                                ideas to life.
                            </p>

                            <div className="mt-5 rounded-md bg-[#303B28] px-6 py-2.5 text-xs text-white">
                                Book a session
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}