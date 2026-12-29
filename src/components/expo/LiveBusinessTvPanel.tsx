import { useState } from 'react';
import { ArrowUpRight, Calendar, Mic2, Play, Radio, Tv, Video } from 'lucide-react';
import {
  LIVE_BUSINESS_TV_SHOWS,
  buildFreeVideoRoomUrl,
  type LiveTvShow,
} from '../../data/globalLiveData';
import { portalLink } from '../../data/wbcData';
import { LVE_IMAGES } from '../../data/liveExhibitionData';

export function LiveBusinessTvPanel() {
  const [selectedShow, setSelectedShow] = useState<LiveTvShow>(LIVE_BUSINESS_TV_SHOWS[0]);

  return (
    <section className="space-y-8">
      {/* Main Broadcast Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#050f1e] text-white rounded-xl border border-[#C9A44C]/45 overflow-hidden p-6 sm:p-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-video rounded-xl overflow-hidden border border-[#C9A44C]/40 bg-black">
            <img
              src={LVE_IMAGES.heroHall}
              alt={`${selectedShow.title} live broadcast stage`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent flex flex-col justify-between p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-bold">
                  <Radio className="w-3.5 h-3.5" />
                  <span>{selectedShow.code} · WBC LIVE TV</span>
                </span>
                <span className="text-[11px] font-semibold text-[#ffcf33]">
                  {selectedShow.schedule}
                </span>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {selectedShow.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
                  {selectedShow.description}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={buildFreeVideoRoomUrl(selectedShow.roomSlug)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-md"
            >
              <Video className="w-4 h-4" />
              <span>Join Free Live Broadcast / Q&amp;A Room</span>
            </a>
            <a
              href={portalLink('events', { show: selectedShow.id })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] text-xs sm:text-sm font-bold rounded-md"
            >
              <Mic2 className="w-4 h-4" />
              <span>Book CEO Interview / Slot</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4 bg-white/[0.05] border border-white/15 rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 text-[#ffcf33] text-sm font-bold">
            <Tv className="w-5 h-5" />
            <span>WBC International Live Business Show</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Broadcasting 10 flagship business shows covering global news, CEO interviews, investor deal desks, live product launches, women entrepreneurs, startups, global summits, country spotlights, awards, and guided expo tours.
          </p>
          <div className="space-y-2 text-xs text-slate-200 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#ffcf33] shrink-0" />
              <span>Format: <strong>{selectedShow.hostFormat}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4 text-[#ffcf33] shrink-0" />
              <span>Topic: <strong>{selectedShow.topic}</strong></span>
            </div>
          </div>
          <a
            href={portalLink('advertising', { format: 'tv-sponsor' })}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-[#ffcf33]/50 hover:border-[#ffcf33] text-[#ffcf33] text-xs font-bold rounded-md"
          >
            <span>Sponsor a Show Segment</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* 10 Flagship Programs Grid */}
      <div className="space-y-4">
        <div>
          <p className="text-xs font-bold text-[#9f791e] uppercase tracking-wide">
            Complete Program Lineup
          </p>
          <h3 className="text-2xl font-bold text-[#0B1F3A]">
            10 Live Business TV Programs
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {LIVE_BUSINESS_TV_SHOWS.map((show) => {
            const active = selectedShow.id === show.id;
            return (
              <button
                key={show.id}
                type="button"
                onClick={() => setSelectedShow(show)}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[#0B1F3A] text-white border-[#C9A44C]'
                    : 'bg-white text-[#0B1F3A] border-slate-200 hover:border-[#C9A44C]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                  <span className={active ? 'text-[#ffcf33]' : 'text-[#9f791e]'}>{show.code}</span>
                  <Radio className="w-3 h-3 text-red-500" />
                </div>
                <div className="text-sm font-bold leading-snug">{show.title}</div>
                <p className={`text-[11px] leading-snug ${active ? 'text-slate-300' : 'text-slate-600'}`}>
                  {show.topic}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
