"use client";

import styles from "./Bookings.module.css";

import { Radio, Video, Phone, CalendarDays, TrendingUp } from "lucide-react";
import type { Booking, BookingStats as BookingStatsType } from "@/types/booking";

interface Props {
    stats: BookingStatsType;
    bookings?: Booking[];
}

export default function BookingStats({ stats, bookings = [] }: Props) {
    const cards = [
        { title: "Total live streams", value: stats.total_live_streams, icon: Radio, type: "live_stream" },
        { title: "Total video calls", value: stats.total_video_calls, icon: Video, type: "video" },
        { title: "Total audio calls", value: stats.total_audio_calls, icon: Phone, type: "audio" },
        { title: "Total bookings", value: stats.total_bookings, icon: CalendarDays, type: null }
    ];
    const now = Date.now();
    const weekAgo = now - 7 * 86400000;

    return (
        <div className={styles.stats}>
            {cards.map(({ title, value, icon: Icon, type }) => {
                const recent = bookings.filter(b => {
                    const time = Date.parse(b.created_at);
                    return (!type || b.call_type === type) && time >= weekAgo && time <= now;
                }).length;
                return (
                    <section key={title} className={styles.statCard}>
                        <div className={styles.statTile}>
                            <div className={styles.statLabel}>
                                <span className={styles.statIcon}>
                                    <Icon size={14} strokeWidth={1.8} />
                                </span>
                                <p className={styles.statName}>{title}</p>
                            </div>
                            <p className={styles.statValue}>
                                {Number(value).toLocaleString("en-IN")}
                            </p>
                        </div>
                        <p className={styles.statFoot}>
                            <TrendingUp size={15} className={styles.green} />
                            <span className={styles.green}>+{recent}</span>
                            <span>in last 7 days</span>
                        </p>
                    </section>
                );
            })}
        </div>
    );
}
