import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRecommendations } from '../services/api';

const statCards = [
  { label: 'Jobs Matched',   value: '1,284', delta: '+12%', icon: '💼', color: 'bg-lavender text-chalk' },
  { label: 'Resumes Parsed', value: '847',   delta: '+8%',  icon: '📄', color: 'bg-ink text-chalk' },
  { label: 'Skills Indexed', value: '3.2k',  delta: '+21%', icon: '🧠', color: 'bg-chalk text-ink border border-ink' },
  { label: 'Active Users',   value: '512',   delta: '+5%',  icon: '👤', color: 'bg-lavender/20 text-ink border border-lavender' },
];

const recentActivity = [
  { name: 'Aisha Rahman',  role: 'ML Engineer',       score: 94, time: '2m ago' },
  { name: 'James Carver',  role: 'Frontend Dev',       score: 88, time: '9m ago' },
  { name: 'Priya Nair',    role: 'Data Analyst',       score: 76, time: '14m ago' },
  { name: 'Carlos Mendes', role: 'Backend Engineer',   score: 91, time: '31m ago' },
  { name: 'Sofia Erikson', role: 'Product Designer',   score: 83, time: '1h ago' },
];

const stageColor = {
  'Recommended': 'bg-lavender text-chalk',
  'Reviewing':   'bg-lavender text-chalk',
  'Shortlisted': 'bg-ink text-chalk',
  'Applied':     'bg-chalk text-ink border border-ink',
  'Screening':   'bg-lavender/20 text-ink border border-lavender',
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hoverUpload, setHoverUpload] = useState(false);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);

  useEffect(() => {
    const fetchJobs = async () => {
        if (user && user.id) {
            setIsLoadingJobs(true);
            try {
                const data = await getRecommendations(user.id);
                setRecommendedJobs(data.recommendations || []);
            } catch (error) {
                console.error("Failed to fetch dashboard recommendations:", error);
            } finally {
                setIsLoadingJobs(false);
            }
        }
    };
    fetchJobs();
  }, [user]);

  return (
    <div className="relative min-h-screen bg-lavender-surface overflow-hidden pt-20 pb-10">

      {/* Grain overlay */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.035]"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: '180px 180px' }} />

      {/* Floating blobs */}
      <div className="absolute top-32 -left-20 w-72 h-72 bg-lavender/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-40 -right-24 w-96 h-96 bg-lavender/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-6">

        {/* ── Page Header ── */}
        <div className="mb-10 animate-slide-up">
          <div className="inline-block px-3 py-1 border-[1.5px] border-ink bg-chalk text-ink font-bold text-[10px] uppercase tracking-widest mb-4 shadow-[2px_2px_0px_#0D0D0D]">
            Overview
          </div>
          <h1 className="font-display font-800 text-4xl md:text-5xl text-ink leading-tight">
            Welcome back 👋
          </h1>
          <p className="text-ink/60 font-body mt-2 text-base">
            Here's what's happening in your job pipeline today.
          </p>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 animate-slide-up-delay">
          {statCards.map((s) => (
            <div key={s.label} className={`${s.color} p-5 border-[1.5px] border-ink shadow-[4px_4px_0px_#0D0D0D] transition-transform hover:-translate-y-1 hover:shadow-[6px_6px_0px_#0D0D0D]`}>
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="font-display font-800 text-3xl leading-none mb-1">{s.value}</div>
              <div className="text-xs font-bold uppercase tracking-widest opacity-70">{s.label}</div>
              <div className="mt-2 text-[11px] font-body font-bold opacity-80">{s.delta} this week</div>
            </div>
          ))}
        </div>

        {/* ── Main Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left column — activity + pipeline */}
          <div className="lg:col-span-2 flex flex-col gap-6">

            {/* Your Recommended Jobs */}
            <div className="bg-chalk border-[1.5px] border-ink shadow-[4px_4px_0px_#0D0D0D] p-6 animate-slide-up-delay2">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-bold text-xl text-ink">Your Recommended Jobs</h2>
                {recommendedJobs.length > 0 && (
                    <button onClick={() => navigate(`/recommendations/${user.id}`)} className="text-xs font-bold text-lavender hover:underline">View All →</button>
                )}
              </div>
              
              <div className="space-y-3">
                {isLoadingJobs ? (
                  <p className="text-sm text-ink-muted">Loading your matches...</p>
                ) : recommendedJobs.length > 0 ? (
                  recommendedJobs.slice(0, 4).map((j, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border border-ink/10 hover:border-lavender hover:bg-lavender/5 transition-all cursor-pointer group" onClick={() => navigate(`/recommendations/${user.id}`)}>
                      <div>
                        <p className="font-display font-bold text-sm text-ink group-hover:text-lavender-dark transition-colors">{j.title}</p>
                        <p className="text-xs text-ink/50 font-body">{j.company} • {j.location}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 ${stageColor['Recommended']}`}>
                          Recommended
                        </span>
                        <span className="text-sm font-display font-bold text-lavender">{j.match_score}%</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-ink-muted mb-3">No specific recommendations found.</p>
                    <button onClick={() => navigate('/upload')} className="text-xs font-bold bg-lavender/10 text-lavender px-3 py-1.5 rounded">Upload Resume to Match</button>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-chalk border-[1.5px] border-ink shadow-[4px_4px_0px_#0D0D0D] p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-bold text-xl text-ink">Recent Activity</h2>
                <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">Live</span>
              </div>
              <div className="space-y-3">
                {recentActivity.map((r, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-ink/10 last:border-0 hover:bg-lavender/5 -mx-2 px-2 transition-colors rounded">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-lavender/20 border border-lavender flex items-center justify-center font-display font-bold text-xs text-lavender-dark">
                        {r.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-display font-bold text-sm text-ink">{r.name}</p>
                        <p className="text-xs text-ink/50 font-body">{r.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="score-ring" style={{ color: r.score >= 90 ? '#A855F7' : r.score >= 80 ? '#0D0D0D' : '#7A7A7A' }}>
                        {r.score}%
                      </div>
                      <span className="text-[10px] text-ink/40 font-body w-12 text-right">{r.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column — Upload CTA + Quick Links */}
          <div className="flex flex-col gap-6">

            {/* ── RESUME UPLOAD CARD ── */}
            <button
              id="upload-resume-card"
              onClick={() => navigate('/upload')}
              onMouseEnter={() => setHoverUpload(true)}
              onMouseLeave={() => setHoverUpload(false)}
              className={`relative overflow-hidden w-full text-left bg-ink text-chalk border-[1.5px] border-ink p-6 transition-all duration-300 group
                ${hoverUpload ? 'shadow-[8px_8px_0px_#A855F7] -translate-y-1' : 'shadow-[4px_4px_0px_#A855F7]'}`}
            >
              {/* Pulsing dot */}
              <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-lavender animate-ping" />
              <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-lavender" />

              {/* Decorative blob */}
              <div className={`absolute -bottom-6 -right-6 w-32 h-32 bg-lavender/20 rounded-full transition-transform duration-500 ${hoverUpload ? 'scale-150' : 'scale-100'}`} />

              <div className="relative z-10">
                <div className={`w-14 h-14 border-2 border-chalk rounded-full flex items-center justify-center text-2xl mb-5 transition-transform duration-300 ${hoverUpload ? 'rotate-12 scale-110' : ''}`}>
                  📄
                </div>
                <h3 className="font-display font-800 text-2xl mb-2 leading-tight">
                  Upload<br />Your Resume
                </h3>
                <p className="text-chalk/70 text-sm font-body mb-5 leading-relaxed">
                  Let our AI parse your skills and match you to your dream role in seconds.
                </p>
                <div className="inline-flex items-center gap-2 bg-chalk text-ink font-display font-bold text-sm px-4 py-2 border-2 border-chalk group-hover:bg-lavender group-hover:text-chalk group-hover:border-lavender transition-all duration-200">
                  Get Started →
                </div>
              </div>
            </button>

            {/* Quick Stats bar */}
            <div className="bg-chalk border-[1.5px] border-ink shadow-[4px_4px_0px_#0D0D0D] p-5">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-ink mb-4">Match Quality</h3>
              {[
                { label: 'Technical Skills', pct: 87 },
                { label: 'Experience Level', pct: 74 },
                { label: 'Industry Fit',     pct: 92 },
              ].map((m) => (
                <div key={m.label} className="mb-3 last:mb-0">
                  <div className="flex justify-between text-xs font-body mb-1">
                    <span className="text-ink/60">{m.label}</span>
                    <span className="font-bold text-ink">{m.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-ink/10 w-full relative overflow-hidden">
                    <div
                      className="absolute left-0 top-0 h-full bg-lavender transition-all duration-700"
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick links */}
            <div className="bg-chalk border-[1.5px] border-ink shadow-[4px_4px_0px_#0D0D0D] p-5">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-ink mb-4">Quick Links</h3>
              {[
                { label: '🔍  Browse All Jobs',    href: '#' },
                { label: '📊  View Analytics',     href: '#' },
                { label: '⚙️  Account Settings',   href: '#' },
                { label: '💬  Support',            href: '#' },
              ].map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="flex items-center justify-between py-2.5 border-b border-ink/10 last:border-0 text-sm font-body text-ink/70 hover:text-lavender-dark hover:pl-1 transition-all"
                >
                  {l.label}
                  <span className="text-ink/30">→</span>
                </a>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Footer shelf */}
      <div className="relative z-10 mt-12 border-t-2 border-ink h-12 flex items-center justify-center">
        <p className="text-xs font-display font-bold uppercase tracking-widest text-ink/30">
          Hirewise · Built for the future of work
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
