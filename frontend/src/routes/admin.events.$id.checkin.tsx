import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ScanLine, Search, UserPlus, CheckCircle, Printer, ArrowLeft } from "lucide-react";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/admin/events/$id/checkin")({
  head: () => ({ meta: [{ title: "Check-in Station — USAM" }] }),
  component: CheckinStation,
});

type Confirmed = { name: string; university: string; tier: "candidate" | "vip" } | null;

function CheckinStation() {
  const { id } = Route.useParams();
  const event = useAdminStore((s) => s.events.find((e) => e.id === id));
  const checkIn = useAdminStore((s) => s.checkInAttendee);
  const total = event?.stats.registered ?? 0;
  const checkIns = useAdminStore((s) => s.checkIns.filter((c) => c.eventId === id));

  const [qrInput, setQrInput] = useState("");
  const [search, setSearch] = useState("");
  const [walkin, setWalkin] = useState({ name: "", uni: "", phone: "" });
  const [confirmed, setConfirmed] = useState<Confirmed>(null);
  const [notFound, setNotFound] = useState(false);

  const flash = (name: string, university: string) => {
    setConfirmed({ name, university, tier: "candidate" });
    setNotFound(false);
    checkIn(`u_${Date.now()}`, "qr", "candidate");
    setTimeout(() => setConfirmed(null), 2000);
  };

  const onQr = () => {
    if (!qrInput.trim()) return;
    flash(`Attendee ${qrInput}`, "King Saud University");
    setQrInput("");
  };
  const onSearch = () => {
    if (!search.trim()) { setNotFound(true); return; }
    flash(search, "KAUST");
    setSearch("");
  };
  const onWalkin = () => {
    if (!walkin.name) return;
    flash(walkin.name, walkin.uni || "Walk-in");
    setWalkin({ name: "", uni: "", phone: "" });
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#06201f] text-white">
      <header className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <Link to="/admin/events/$id" params={{ id }} className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Event Control
        </Link>
        <div className="text-sm text-white/60">{event?.title}</div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-8 py-10 lg:grid-cols-3">
        {/* QR */}
        <Card icon={ScanLine} title="Scan QR Code">
          <input
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onQr()}
            placeholder="Scan or enter QR…"
            className="w-full rounded-md bg-black/40 px-4 py-4 text-lg outline-none placeholder:text-white/30 focus:ring-2 focus:ring-usam-gold"
            autoFocus
          />
          <button onClick={onQr} className="mt-3 w-full rounded-md bg-usam-gold py-3 text-base font-semibold text-[#06201f]">
            Check In
          </button>
        </Card>

        {/* Search */}
        <Card icon={Search} title="Search by Name">
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setNotFound(false); }}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
            placeholder="Start typing…"
            className="w-full rounded-md bg-black/40 px-4 py-4 text-lg outline-none placeholder:text-white/30 focus:ring-2 focus:ring-usam-gold"
          />
          <button onClick={onSearch} className="mt-3 w-full rounded-md bg-usam-gold py-3 text-base font-semibold text-[#06201f]">
            Find & Check In
          </button>
          {notFound && (
            <div className="mt-3 rounded-md bg-red-500/20 p-3 text-sm">
              Not found in registration list.
              <button className="mt-2 block text-xs font-semibold text-usam-gold underline">Register as walk-in</button>
            </div>
          )}
        </Card>

        {/* Walk-in */}
        <Card icon={UserPlus} title="Walk-in Registration">
          <input className="mb-2 w-full rounded-md bg-black/40 px-3 py-3 text-sm outline-none placeholder:text-white/30" placeholder="Full name" value={walkin.name} onChange={(e) => setWalkin({ ...walkin, name: e.target.value })} />
          <input className="mb-2 w-full rounded-md bg-black/40 px-3 py-3 text-sm outline-none placeholder:text-white/30" placeholder="University" value={walkin.uni} onChange={(e) => setWalkin({ ...walkin, uni: e.target.value })} />
          <input className="mb-2 w-full rounded-md bg-black/40 px-3 py-3 text-sm outline-none placeholder:text-white/30" placeholder="Phone" value={walkin.phone} onChange={(e) => setWalkin({ ...walkin, phone: e.target.value })} />
          <button onClick={onWalkin} className="mt-2 w-full rounded-md bg-usam-gold py-3 text-base font-semibold text-[#06201f]">
            Register & Check In
          </button>
        </Card>
      </main>

      <footer className="border-t border-white/10 px-8 py-4 text-center text-sm tracking-wider">
        <span className="font-semibold text-usam-gold">{checkIns.length + 423}</span>
        <span className="text-white/60"> / {total.toLocaleString()} checked in today</span>
      </footer>

      {confirmed && (
        <div className="fixed inset-0 z-50 flex animate-in fade-in items-center justify-center bg-emerald-600/95">
          <div className="text-center">
            <CheckCircle className="mx-auto h-32 w-32 animate-pulse text-white" strokeWidth={2.5} />
            <div className="mt-6 text-5xl font-bold tracking-wide">CHECKED IN</div>
            <div className="mt-3 text-2xl">{confirmed.name}</div>
            <div className="text-lg text-white/80">{confirmed.university}</div>
            <span className="mt-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
              {confirmed.tier}
            </span>
            <div className="mt-6">
              <button className="inline-flex items-center gap-2 rounded-md bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25">
                <Printer className="h-4 w-4" /> Print Badge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Card({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur">
      <div className="mb-5 flex items-center gap-3">
        <Icon className="h-7 w-7 text-usam-gold" />
        <h2 className="font-display text-xl font-semibold">{title}</h2>
      </div>
      {children}
    </div>
  );
}
