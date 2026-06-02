import { useState, useEffect, useRef } from 'react';

// Live Emirate areas mapping
const EMIRATES_AREAS: Record<string, string[]> = {
  dubai: ['JLT', 'DIFC', 'Business Bay', 'Downtown Dubai', 'Dubai Marina', 'Jumeirah', 'Deira', 'Al Barsha', 'Bur Dubai', 'Other'],
  abudhabi: ['Corniche', 'Al Reem Island', 'Khalidiyah', 'Yas Island', 'Al Raha', 'Saadiyat Island', 'Other'],
  sharjah: ['Al Nahda', 'Al Majaz', 'Al Qasimia', 'Al Taawun', 'Other'],
  ajman: ['Ajman City Centre', 'Al Rashidiya', 'Other'],
  rak: ['RAK City', 'Al Hamra', 'Other'],
  fujairah: ['Fujairah City', 'Other'],
  uaq: ['UAQ City', 'Other']
};

export default function App() {
  // Cursor Refs
  const dotRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);

  // Core App States
  const [spotsRemaining, setSpotsRemaining] = useState(77);
  const [memberCount, setMemberCount] = useState(23);
  const [submitted, setSubmitted] = useState(false);
  const [successId, setSuccessId] = useState('#024');

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedEmirate, setSelectedEmirate] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');

  // Customized Member Card Face
  const [cardHolder, setCardHolder] = useState('YOUR NAME HERE');
  const [cardNo, setCardNo] = useState('#001 of 100');

  // Input Field Border Highlights on Validation Errors
  const [hasNameError, setHasNameError] = useState(false);
  const [hasPhoneError, setHasPhoneError] = useState(false);
  const [hasEmirateError, setHasEmirateError] = useState(false);
  const [hasAreaError, setHasAreaError] = useState(false);
  const [hasPlanError, setHasPlanError] = useState(false);

  // Floating Particles
  const [particles, setParticles] = useState<Array<{ id: number; left: number; top: number; size: number; delay: number; duration: number }>>([]);

  // Countdown timer state
  const [countdown, setCountdown] = useState({
    days: '00',
    hours: '00',
    minutes: '00',
    seconds: '00'
  });

  // Generate gold floating particles
  useEffect(() => {
    const list = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 10
    }));
    setParticles(list);
  }, []);

  // Sync cursor movement & hover effects
  useEffect(() => {
    const dot = dotRef.current;
    const circle = circleRef.current;

    const handleMouseMove = (e: MouseEvent) => {
      if (dot) {
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
      }
      setTimeout(() => {
        if (circle) {
          circle.style.left = `${e.clientX}px`;
          circle.style.top = `${e.clientY}px`;
        }
      }, 80);
    };

    window.addEventListener('mousemove', handleMouseMove);

    const handleMouseEnter = () => {
      if (circle) {
        circle.style.transform = 'translate(-50%, -50%) scale(1.8)';
        circle.style.borderColor = 'rgba(201,168,76,0.7)';
        circle.style.backgroundColor = 'rgba(201,168,76,0.05)';
      }
    };

    const handleMouseLeave = () => {
      if (circle) {
        circle.style.transform = 'translate(-50%, -50%) scale(1)';
        circle.style.borderColor = 'rgba(201,168,76,0.4)';
        circle.style.backgroundColor = 'transparent';
      }
    };

    const registerHoverEffects = () => {
      const interactive = document.querySelectorAll('button, select, input, a, [role="button"]');
      interactive.forEach(el => {
        el.addEventListener('mouseenter', handleMouseEnter);
        el.addEventListener('mouseleave', handleMouseLeave);
      });
    };

    registerHoverEffects();

    // Re-register hover effects occasionally to cover newly mounted DOM nodes (like form fields/success elements)
    const interval = setInterval(registerHoverEffects, 1000);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(interval);
      const interactive = document.querySelectorAll('button, select, input, a, [role="button"]');
      interactive.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  // Update Countdown to July 1, 2026
  useEffect(() => {
    const target = new Date('2026-07-01T00:00:00');

    const tick = () => {
      const now = new Date();
      const difference = target.getTime() - now.getTime();

      if (difference <= 0) {
        setCountdown({ days: '00', hours: '00', minutes: '00', seconds: '00' });
        return;
      }

      const d = Math.floor(difference / (1000 * 60 * 60 * 24));
      const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((difference % (1000 * 60)) / 1000);

      setCountdown({
        days: String(d).padStart(2, '0'),
        hours: String(h).padStart(2, '0'),
        minutes: String(m).padStart(2, '0'),
        seconds: String(s).padStart(2, '0')
      });
    };

    tick();
    const intervalId = setInterval(tick, 1000);
    return () => clearInterval(intervalId);
  }, []);

  // Reveal Sections on Scroll (Intersection Observer)
  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, idx * 60);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    reveals.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [submitted]); // re-run to trigger onSuccess templates if needed

  // Handle Form Submission
  const submitForm = () => {
    // Validate inputs
    let valid = true;

    if (!name.trim()) {
      setHasNameError(true);
      setTimeout(() => setHasNameError(false), 2000);
      valid = false;
    }
    if (!phone.trim()) {
      setHasPhoneError(true);
      setTimeout(() => setHasPhoneError(false), 2000);
      valid = false;
    }
    if (!selectedEmirate) {
      setHasEmirateError(true);
      setTimeout(() => setHasEmirateError(false), 2000);
      valid = false;
    }
    if (!selectedArea) {
      setHasAreaError(true);
      setTimeout(() => setHasAreaError(false), 2000);
      valid = false;
    }
    if (!selectedPlan) {
      setHasPlanError(true);
      setTimeout(() => setHasPlanError(false), 2000);
      valid = false;
    }

    if (!valid) return;

    // Increment metrics
    const newMemberCount = memberCount + 1;
    const newSpotsRemaining = spotsRemaining - 1;

    setMemberCount(newMemberCount);
    setSpotsRemaining(newSpotsRemaining);

    // Dynamic ID prefix padding (e.g., #024)
    const formattedId = '#' + String(newMemberCount).padStart(3, '0');
    setSuccessId(formattedId);

    // If Asil plan was selected, dynamically personalize card visuals
    if (selectedPlan === 'asil') {
      setCardHolder(name.toUpperCase());
      setCardNo(`${formattedId} of 100`);
    }

    setSubmitted(true);
  };

  return (
    <div className="grain min-h-screen relative select-none">
      {/* Custom Mouse Cursor */}
      <div ref={dotRef} className="cursor-dot hidden md:block" id="cursor" />
      <div ref={circleRef} className="cursor-circle hidden md:block" id="cursorRing" />

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 padding-22 px-6 md:px-16 py-6 flex justify-between items-center bg-gradient-to-b from-[#1C120A] via-[#1C120A]/95 to-transparent">
        <div className="nav-logo font-serif text-[26px] font-light text-[var(--gold)] tracking-[5px] uppercase">
          LAHZA
          <small className="font-sans text-[10px] text-[var(--sand)] block tracking-[3px] opacity-60 mt-[-3px] normal-case">لحظة</small>
        </div>
        <div className="nav-spots font-mono text-[11px] text-[var(--gold)] tracking-[2px] bg-[rgba(201,168,76,0.08)] border border-[var(--border)] px-4 py-2">
          Founding Spots: <span className="text-[var(--cream)] font-semibold" id="navSpots">{spotsRemaining}</span> remaining
        </div>
      </nav>

      {/* HERO SECTION */}
      <section 
        className="hero min-h-screen flex items-center justify-start relative overflow-hidden px-6 md:px-16 pt-[120px] pb-20 bg-[#1C120A]"
        style={{
          backgroundImage: `url('https://i.ibb.co/YFDWKPM7/F7-A48-E97-EFB1-479-C-8-E8-B-94-CE292-C9-D15.png')`,
          backgroundSize: 'cover',
          backgroundPosition: '60% center'
        }}
      >
        {/* Dynamic Multi-layer dark filters for layout mood & readability */}
        <div className="absolute inset-0 z-1 bg-gradient-to-r from-[#1C120A]/95 via-[#1C120A]/70 to-[#1C120A]/20" />
        <div className="absolute inset-0 z-1 bg-gradient-to-b from-[#1C120A]/20 via-transparent to-[#1C120A]/40" />
        <div className="absolute bottom-0 left-0 right-0 h-[220px] z-[2] bg-gradient-to-t from-[#1C120A] via-[#1C120A]/60 to-transparent" />

        {/* Floating golden background particle animations */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[2]">
          {particles.map((p) => (
            <span
              key={p.id}
              className="absolute rounded-full bg-[var(--gold)] opacity-30"
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animation: `fadeUp ${p.duration}s linear infinite`,
                animationDelay: `${p.delay}s`
              }}
            />
          ))}
        </div>

        {/* Hero Interactive Text & Actions Content */}
        <div className="relative z-10 max-w-[660px] flex flex-col justify-center h-full">
          <div className="hero-tag font-sans text-[10px] tracking-[5px] uppercase text-[var(--gold)] mb-5 flex items-center gap-3 animate-fade-up-1">
            <span className="w-[30px] h-[1px] bg-[var(--gold)] block" />
            Founding 100 Members · UAE
          </div>
          
          <h1 className="hero-title font-serif text-[clamp(42px,5.5vw,80px)] font-light leading-[0.95] tracking-[-1px] text-[var(--cream)] animate-fade-up-2">
            Your Coffee.<br />
            Your <em className="italic text-[var(--gold)]">Circle.</em><br />
            Your City.
          </h1>
          
          <div className="hero-arabic font-sans text-[clamp(28px,4vw,52px)] font-light text-[rgba(201,168,76,0.15)] leading-none mt-2 animate-fade-up-3">
            لحظة
          </div>
          
          <p className="hero-sub font-serif text-[20px] italic text-[var(--sand)] mt-6 mb-4 animate-fade-up-4">
            Premium coffee membership — launching July 2026
          </p>
          
          <p className="hero-desc text-[15px] leading-[1.8] text-[var(--muted)] max-w-[520px] font-light animate-fade-up-5">
            Lahza is the UAE's first invite-only coffee membership that gives you unlimited access to the finest cafés across the Emirates — with no daily limits, no apps, and no complexity. Just order, walk in, and sip.
          </p>
          
          <div className="hero-actions mt-10 flex gap-5 items-center flex-wrap animate-fade-up-6">
            <button 
              onClick={() => document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-primary px-10 py-4 font-sans text-[13px] font-bold tracking-[3px] uppercase text-[#1C120A] bg-gradient-to-br from-[var(--gold)] to-[var(--gold-deep)] hover:scale-[1.02] transform transition-all active:scale-[0.98] cursor-pointer gold-hover-shadow"
            >
              Claim Your Founding Spot
            </button>
            <span className="hero-note text-[11px] text-[var(--muted)] tracking-[1px]">
              ⬡ Only <strong className="text-[var(--gold)] font-bold">100</strong> founding spots available
            </span>
          </div>
        </div>
      </section>

      {/* COUNTER STRIP SECTION */}
      <div className="counter-strip px-6 md:px-16 py-0 reveal">
        <div className="counter-inner bg-gradient-to-br from-[#2A1A0F] to-[#221509] border border-[var(--border)] px-4 sm:px-6 md:px-12 py-8 md:py-10 grid grid-cols-2 md:grid-cols-7 gap-y-8 gap-x-4 md:gap-0 items-center justify-center">
          <div className="counter-item text-center">
            <div className="counter-num font-serif text-[32px] sm:text-[42px] md:text-[52px] font-light text-[var(--gold)] leading-none" id="spotsCount">
              {spotsRemaining}
            </div>
            <div className="counter-label text-[10px] tracking-[3px] uppercase text-[var(--muted)] mt-1">
              Spots Remaining
            </div>
          </div>
          
          <div className="counter-div hidden md:block w-[1px] h-[60px] bg-[var(--border)] mx-auto" />
          
          <div className="counter-item text-center">
            <div className="counter-num font-serif text-[32px] sm:text-[42px] md:text-[52px] font-light text-[var(--gold)] leading-none">
              {memberCount}
            </div>
            <div className="counter-label text-[10px] tracking-[3px] uppercase text-[var(--muted)] mt-1">
              Members Joined
            </div>
          </div>
          
          <div className="counter-div hidden md:block w-[1px] h-[60px] bg-[var(--border)] mx-auto" />
          
          <div className="counter-item text-center">
            <div className="counter-num font-serif text-[32px] sm:text-[42px] md:text-[52px] font-light text-[var(--gold)] leading-none">
              100
            </div>
            <div className="counter-label text-[10px] tracking-[3px] uppercase text-[var(--muted)] mt-1">
              Founding Limit
            </div>
          </div>
          
          <div className="counter-div hidden md:block w-[1px] h-[60px] bg-[var(--border)] mx-auto" />
          
          <div className="counter-item text-center col-span-1">
            <div className="counter-num font-serif text-[32px] sm:text-[42px] md:text-[52px] font-light text-[var(--gold)] leading-none">
              Forever
            </div>
            <div className="counter-label text-[10px] tracking-[3px] uppercase text-[var(--muted)] mt-1">
              Price Locked
            </div>
          </div>
        </div>

        {/* Spots progress bar container */}
        <div className="border border-t-0 border-[var(--border)] bg-gradient-to-br from-[#2A1A0F] to-[#221509]">
          <div className="px-6 md:px-12 py-5 max-w-4xl mx-auto">
            <div className="spots-bar">
              <div className="spots-bar-label flex justify-between text-[11px] text-[var(--muted)] tracking-[2px] mb-2">
                <span>0 spots</span>
                <span className="text-[var(--gold)] font-medium">{memberCount} of 100 claimed</span>
                <span>100 spots</span>
              </div>
              <div className="spots-bar-track h-[2px] bg-[rgba(201,168,76,0.1)] relative w-full">
                <div 
                  className="spots-bar-fill h-full bg-gradient-to-r from-[var(--gold-deep)] to-[var(--gold)] transition-all duration-1000 ease-out" 
                  style={{ width: `${memberCount}%` }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* COUNTDOWN TIMER SECTION */}
      <div className="countdown-section px-6 md:px-16 py-0 mt-6 reveal">
        <div className="countdown-inner text-center p-4 sm:p-8 border border-[var(--border)] bg-[rgba(201,130,50,0.03)]">
          <div className="countdown-label text-[10px] tracking-[4px] uppercase text-[var(--gold)] mb-5">
            Launching In
          </div>
          <div className="countdown-timer flex justify-center gap-[2px] bg-[var(--border)] max-w-2xl mx-auto">
            <div className="countdown-unit bg-[#1C120A] py-4 md:py-6 px-1 sm:px-4 md:px-10 text-center flex-1 min-w-0">
              <div className="countdown-digits font-serif text-[28px] sm:text-[36px] md:text-[56px] font-light text-[var(--cream)] leading-none">
                {countdown.days}
              </div>
              <div className="countdown-unit-label font-mono text-[9px] md:text-[10px] text-[var(--muted)] tracking-[2px] md:tracking-[3px] mt-1 space-x-1">
                Days
              </div>
            </div>
            
            <div className="countdown-unit bg-[#1C120A] py-4 md:py-6 px-1 sm:px-4 md:px-10 text-center flex-1 min-w-0">
              <div className="countdown-digits font-serif text-[28px] sm:text-[36px] md:text-[56px] font-light text-[var(--cream)] leading-none">
                {countdown.hours}
              </div>
              <div className="countdown-unit-label font-mono text-[9px] md:text-[10px] text-[var(--muted)] tracking-[2px] md:tracking-[3px] mt-1">
                Hours
              </div>
            </div>
            
            <div className="countdown-unit bg-[#1C120A] py-4 md:py-6 px-1 sm:px-4 md:px-10 text-center flex-1 min-w-0">
              <div className="countdown-digits font-serif text-[28px] sm:text-[36px] md:text-[56px] font-light text-[var(--cream)] leading-none">
                {countdown.minutes}
              </div>
              <div className="countdown-unit-label font-mono text-[9px] md:text-[10px] text-[var(--muted)] tracking-[2px] md:tracking-[3px] mt-1">
                Minutes
              </div>
            </div>
            
            <div className="countdown-unit bg-[#1C120A] py-4 md:py-6 px-1 sm:px-4 md:px-10 text-center flex-1 min-w-0">
              <div className="countdown-digits font-serif text-[28px] sm:text-[36px] md:text-[56px] font-light text-[var(--cream)] leading-none">
                {countdown.seconds}
              </div>
              <div className="countdown-unit-label font-mono text-[9px] md:text-[10px] text-[var(--muted)] tracking-[2px] md:tracking-[3px] mt-1">
                Seconds
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* THE PROBLEM SECTION */}
      <section className="px-6 md:px-16 py-20">
        <div className="section-tag text-[10px] tracking-[4px] uppercase text-[var(--gold)] mb-5 flex items-center gap-3 reveal">
          <span className="w-6 h-[1px] bg-[var(--gold)] opacity-50 block" />
          The Problem
        </div>
        
        <h2 className="section-title font-serif text-[clamp(36px,4vw,58px)] font-light leading-[1.05] text-[var(--cream)] mb-12 reveal">
          Current Coffee Memberships<br />Are <em className="italic text-[var(--gold)]">Broken.</em>
        </h2>

        <div className="problem-strip grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-[2px] bg-transparent md:bg-[var(--border)] reveal">
          <div className="problem-card bg-[#1a0f0a] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-10 relative">
            <span className="absolute top-4 right-4 text-[18px] text-[#E57373] opacity-40">✗</span>
            <span className="text-[28px] mb-5 block">⏱</span>
            <div className="font-serif text-[22px] text-[#E57373] mb-3">
              Daily Limits
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              Competitors cap you at 2 coffees per day. Miss a day — you lose those credits forever. Your subscription works against you.
            </p>
          </div>

          <div className="problem-card bg-[#1a0f0a] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-10 relative">
            <span className="absolute top-4 right-4 text-[18px] text-[#E57373] opacity-40">✗</span>
            <span className="text-[28px] mb-5 block">📲</span>
            <div className="font-serif text-[22px] text-[#E57373] mb-3">
              App Fatigue
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              Download this app. Create an account. Scan this QR code. Show this coupon. Coffee should never feel like a chore.
            </p>
          </div>

          <div className="problem-card bg-[#1a0f0a] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-10 relative">
            <span className="absolute top-4 right-4 text-[18px] text-[#E57373] opacity-40">✗</span>
            <span className="text-[28px] mb-5 block">🏝</span>
            <div className="font-serif text-[22px] text-[#E57373] mb-3">
              Just Coffee
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              You pay for coffee and get only coffee. No community. No connections. No value beyond the cup in your hand.
            </p>
          </div>
        </div>
      </section>

      {/* WHY LAHZA SECTION (WHY DIFFERENT) */}
      <section className="px-6 md:px-16 pb-20 pt-0">
        <div className="section-tag text-[10px] tracking-[4px] uppercase text-[var(--gold)] mb-5 flex items-center gap-3 reveal">
          <span className="w-6 h-[1px] bg-[var(--gold)] opacity-50 block" />
          Why Lahza
        </div>
        
        <h2 className="section-title font-serif text-[clamp(36px,4vw,58px)] font-light leading-[1.05] text-[var(--cream)] mb-12 reveal">
          We Did Everything<br /><em className="italic text-[var(--gold)]">Differently.</em>
        </h2>

        <div className="why-grid grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-[2px] bg-transparent md:bg-[var(--border)] reveal">
          <div className="why-card bg-[#1C120A] border border-[var(--border)] md:border-none hover:bg-[#221509] p-6 sm:p-8 md:p-12 relative overflow-hidden transition-colors duration-300" data-num="01">
            <span className="why-icon text-[30px] sm:text-[32px] mb-6 block">♾</span>
            <div className="font-serif text-[22px] sm:text-[26px] text-[var(--cream)] mb-3">
              No Daily Limits. Ever.
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              Use your credits any day, any time, any partner café. Have 3 coffees on Monday and none on Tuesday — your credits work around your life, not the other way around.
            </p>
            <span className="inline-block text-[9px] tracking-[3px] uppercase text-[#1C120A] bg-[var(--gold)] px-3 py-1 mt-4 font-semibold">
              Freedom
            </span>
            <span className="absolute bottom-[-5px] right-[10px] font-serif text-[70px] sm:text-[100px] font-light text-[rgba(201,168,76,0.04)] pointer-events-none leading-none select-none">
              01
            </span>
          </div>

          <div className="why-card bg-[#1C120A] border border-[var(--border)] md:border-none hover:bg-[#221509] p-6 sm:p-8 md:p-12 relative overflow-hidden transition-colors duration-300" data-num="02">
            <span className="why-icon text-[30px] sm:text-[32px] mb-6 block">⚡</span>
            <div className="font-serif text-[22px] sm:text-[26px] text-[var(--cream)] mb-3">
              Order in Seconds
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              No app. No login. No scanning. Order from your phone in under 30 seconds. Walk into any partner café, show your code, and your coffee is ready. That is it.
            </p>
            <span className="inline-block text-[9px] tracking-[3px] uppercase text-[#1C120A] bg-[var(--gold)] px-3 py-1 mt-4 font-semibold">
              Simplicity
            </span>
            <span className="absolute bottom-[-5px] right-[10px] font-serif text-[70px] sm:text-[100px] font-light text-[rgba(201,168,76,0.04)] pointer-events-none leading-none select-none">
              02
            </span>
          </div>

          <div className="why-card bg-[#1C120A] border border-[var(--border)] md:border-none hover:bg-[#221509] p-6 sm:p-8 md:p-12 relative overflow-hidden transition-colors duration-300" data-num="03">
            <span className="why-icon text-[30px] sm:text-[32px] mb-6 block">🤝</span>
            <div className="font-serif text-[22px] sm:text-[26px] text-[var(--cream)] mb-3">
              Coffee Is The Door
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              Lahza is not just a coffee membership — it is access to a curated community of UAE professionals. Micro-meetups, networking, and connections that actually matter.
            </p>
            <span className="inline-block text-[9px] tracking-[3px] uppercase text-[#1C120A] bg-[var(--gold)] px-3 py-1 mt-4 font-semibold">
              Community
            </span>
            <span className="absolute bottom-[-5px] right-[10px] font-serif text-[70px] sm:text-[100px] font-light text-[rgba(201,168,76,0.04)] pointer-events-none leading-none select-none">
              03
            </span>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="px-6 md:px-16 py-20 bg-gradient-to-b from-[#221509] to-[#1C120A]">
        <div className="section-tag text-[10px] tracking-[4px] uppercase text-[var(--gold)] mb-5 flex items-center gap-3 reveal">
          <span className="w-6 h-[1px] bg-[var(--gold)] opacity-50 block" />
          How It Works
        </div>
        
        <h2 className="section-title font-serif text-[clamp(36px,4vw,58px)] font-light leading-[1.05] text-[var(--cream)] mb-12 reveal">
          Three Steps.<br /><em className="italic text-[var(--gold)]">That's All.</em>
        </h2>

        <div className="steps-grid grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-[2px] bg-transparent md:bg-[var(--border)] reveal">
          <div className="step-card bg-[#1C120A] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-12 relative">
            <div className="step-num font-serif text-[50px] sm:text-[80px] font-light text-[rgba(201,168,76,0.06)] leading-none absolute top-4 right-6 select-none">
              01
            </div>
            <span className="step-icon text-[28px] mb-5 block">📱</span>
            <div className="font-serif text-[20px] sm:text-[24px] text-[var(--cream)] mb-2">
              Order From Your Phone
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              Open your phone, find a nearby partner café, choose your drink. Done in under 30 seconds. No app needed — ever.
            </p>
          </div>

          <div className="step-card bg-[#1C120A] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-12 relative">
            <div className="step-num font-serif text-[50px] sm:text-[80px] font-light text-[rgba(201,168,76,0.06)] leading-none absolute top-4 right-6 select-none">
              02
            </div>
            <span className="step-icon text-[28px] mb-5 block">🔑</span>
            <div className="font-serif text-[20px] sm:text-[24px] text-[var(--cream)] mb-2">
              Get Your Code
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              Receive a unique order code instantly. Valid for 15 minutes. If you do not use it, your credit is automatically returned.
            </p>
          </div>

          <div className="step-card bg-[#1C120A] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-12 relative">
            <div className="step-num font-serif text-[50px] sm:text-[80px] font-light text-[rgba(201,168,76,0.06)] leading-none absolute top-4 right-6 select-none">
              03
            </div>
            <span className="step-icon text-[28px] mb-5 block">☕</span>
            <div className="font-serif text-[20px] sm:text-[24px] text-[var(--cream)] mb-2">
              Walk In & Sip
            </div>
            <p className="text-[13px] leading-[1.7] text-[var(--muted)] font-light">
              Show your code at the café. Your order is already confirmed. No waiting, no confusion. Just your perfect coffee, every time.
            </p>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP PLANS SECTION */}
      <section className="plans-section px-6 md:px-16 py-20" id="plans">
        <div className="section-tag text-[10px] tracking-[4px] uppercase text-[var(--gold)] mb-5 flex items-center gap-3 reveal">
          <span className="w-6 h-[1px] bg-[var(--gold)] opacity-50 block" />
          Membership
        </div>
        
        <h2 className="section-title font-serif text-[clamp(36px,4vw,58px)] font-light leading-[1.05] text-[var(--cream)] mb-12 reveal">
          Choose Your <em className="italic text-[var(--gold)]">Lahza</em>
        </h2>

        {/* Banner with Founding offer */}
        <div className="founding-banner bg-gradient-to-r from-[var(--gold-deep)] to-[#7A5C20] p-5 md:px-8 flex flex-col md:flex-row gap-4 md:gap-0 justify-between items-center mb-[2px] reveal">
          <div className="founding-banner-text font-serif text-[18px] text-[var(--cream)] italic text-center md:text-left">
            ✦ Founding Member Offer — First 3 coffees on us for all plans ✦
          </div>
          <div className="founding-banner-badge text-[11px] tracking-[2px] uppercase text-[#1C120A] bg-[var(--gold-light)] px-4 py-1.5 font-bold">
            Limited to 100 Members
          </div>
        </div>

        {/* Plans Grid layout */}
        <div className="plans-grid grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-[2px] bg-transparent md:bg-[var(--border)] reveal">
          {/* AWAL PLAN */}
          <div className="plan bg-[#1C120A] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-12 transition-colors duration-300 relative flex flex-col justify-between">
            <div>
              <div className="font-sans text-[13px] text-[var(--gold)] opacity-65 tracking-[2px] mb-2 font-medium">
                أول · Awal
              </div>
              <div className="font-serif text-[36px] font-light text-[var(--cream)] mb-1">
                Lahza Awal
              </div>
              <div className="text-[12px] text-[var(--muted)] tracking-[1px] mb-7">
                Begin your ritual
              </div>
              <div className="text-[13px] text-[rgba(245,237,214,0.3)] line-through font-mono mb-1">
                Regular: 220 AED/mo
              </div>
              <div className="plan-price-row flex items-baseline gap-1.5 mb-1">
                <span className="font-serif text-[20px] text-[var(--gold)]">AED</span>
                <span className="font-serif text-[56px] font-light text-[var(--cream)] leading-none">160</span>
              </div>
              <div className="text-[11px] text-[var(--muted)] tracking-[2px] mb-7">
                / month · founding price
              </div>
              <div className="inline-block text-[11px] tracking-[2px] text-[#1C120A] bg-[var(--success)] px-3 py-1 font-bold mb-7">
                You save 60 AED/mo
              </div>

              {/* Perks list */}
              <ul className="mb-9 text-[13px] text-[var(--muted)] space-y-4">
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> 10 coffee credits per month
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Use any day, any time
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Access to all partner cafés
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Instant mobile ordering
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> 30-day credit window
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Credit top-up available
                </li>
              </ul>
            </div>

            <div>
              <button 
                onClick={() => {
                  setSelectedPlan('awal');
                  document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-4 text-[12px] tracking-[3px] uppercase border border-[rgba(201,168,76,0.25)] text-[var(--sand)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors duration-300 cursor-pointer"
              >
                Claim Awal Spot
              </button>
              <div className="text-[11px] text-[var(--gold)] text-center tracking-[1px] italic mt-3">
                ✦ First 3 coffees free on us
              </div>
            </div>
          </div>

          {/* HAIL — INDUCTED FEATURED PLAN */}
          <div className="plan bg-gradient-to-b from-[#2A1A0F] to-[#1C120A] hover:bg-[#221509] p-6 sm:p-8 md:p-12 transition-colors duration-300 relative flex flex-col justify-between border border-[rgba(201,168,76,0.25)]">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--gold)] to-[var(--gold-deep)]" />
            
            <div>
              <div className="font-sans text-[13px] text-[var(--gold)] opacity-75 tracking-[2px] mb-2 font-medium flex items-center gap-2">
                هيل · Hail <span className="text-[9px] bg-[var(--gold)] text-[#1C120A] px-1.5 py-0.5 font-bold uppercase tracking-[1px]">Most Popular</span>
              </div>
              <div className="font-serif text-[36px] font-light text-[var(--cream)] mb-1">
                Lahza Hail
              </div>
              <div className="text-[12px] text-[var(--muted)] tracking-[1px] mb-7">
                Your daily ritual
              </div>
              <div className="text-[13px] text-[rgba(245,237,214,0.3)] line-through font-mono mb-1">
                Regular: 420 AED/mo
              </div>
              <div className="plan-price-row flex items-baseline gap-1.5 mb-1">
                <span className="font-serif text-[20px] text-[var(--gold)]">AED</span>
                <span className="font-serif text-[56px] font-light text-[var(--cream)] leading-none">320</span>
              </div>
              <div className="text-[11px] text-[var(--muted)] tracking-[2px] mb-7">
                / month · founding price
              </div>
              <div className="inline-block text-[11px] tracking-[2px] text-[#1C120A] bg-[var(--success)] px-3 py-1 font-bold mb-7">
                You save 100 AED/mo
              </div>

              {/* Perks list */}
              <ul className="mb-9 text-[13px] text-[var(--muted)] space-y-4">
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> 20 coffee credits per month
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Use any day, any time
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Access to all partner cafés
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Instant mobile ordering
                </li>
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Community micro-meetup access
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Priority new café access
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Credit top-up available
                </li>
              </ul>
            </div>

            <div>
              <button 
                onClick={() => {
                  setSelectedPlan('hail');
                  document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-4 text-[12px] tracking-[3px] uppercase font-bold text-[#1C120A] bg-gradient-to-r from-[var(--gold)] to-[var(--gold-deep)] hover:scale-[1.01] transition-transform duration-300 cursor-pointer plan-btn-shadow"
              >
                Claim Hail Spot
              </button>
              <div className="text-[11px] text-[var(--gold)] text-center tracking-[1px] italic mt-3">
                ✦ First 3 coffees free on us
              </div>
            </div>
          </div>

          {/* ASIL PREMIUM FOUNDING PLAN */}
          <div className="plan bg-[#1C120A] border border-[var(--border)] md:border-none p-6 sm:p-8 md:p-12 transition-colors duration-300 relative flex flex-col justify-between">
            <div>
              <div className="font-sans text-[13px] text-[var(--gold)] opacity-65 tracking-[2px] mb-2 font-medium">
                أصيل · Asil
              </div>
              <div className="font-serif text-[36px] font-light text-[var(--cream)] mb-1">
                Lahza Asil
              </div>
              <div className="text-[12px] text-[var(--muted)] tracking-[1px] mb-7">
                The noble founding member
              </div>
              <div className="text-[13px] text-[rgba(245,237,214,0.3)] line-through font-mono mb-1">
                Regular: 750 AED/mo
              </div>
              <div className="plan-price-row flex items-baseline gap-1.5 mb-1">
                <span className="font-serif text-[20px] text-[var(--gold)]">AED</span>
                <span className="font-serif text-[56px] font-light text-[var(--cream)] leading-none">480</span>
              </div>
              <div className="text-[11px] text-[var(--muted)] tracking-[2px] mb-7">
                / month · founding price
              </div>
              <div className="inline-block text-[11px] tracking-[2px] text-[#1C120A] bg-[var(--success)] px-3 py-1 font-bold mb-7">
                You save 270 AED/mo
              </div>

              {/* Perks list */}
              <ul className="mb-9 text-[13px] text-[var(--muted)] space-y-4">
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> 30 coffee credits per month
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Use any day, any time
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Access to all partner cafés
                </li>
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Physical Asil membership card
                </li>
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Founding member welcome kit
                </li>
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Priority event invitations
                </li>
                <li className="font-medium text-[var(--cream)] flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Credit transfer to others
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="text-[var(--gold)] mt-1">◆</span> Dedicated member support
                </li>
              </ul>
            </div>

            <div>
              <button 
                onClick={() => {
                  setSelectedPlan('asil');
                  document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-4 text-[12px] tracking-[3px] uppercase border border-[rgba(201,168,76,0.25)] text-[var(--sand)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors duration-300 cursor-pointer"
              >
                Claim Asil Spot
              </button>
              <div className="text-[11px] text-[var(--gold)] text-center tracking-[1px] italic mt-3">
                ✦ First 3 coffees free on us
              </div>
            </div>
          </div>
        </div>

        {/* Lock guarantee banner */}
        <div style={{ marginTop: '2px' }} className="py-5 px-8 bg-[rgba(201,130,50,0.05)] border border-[var(--border)] text-center reveal">
          <p className="text-[12px] text-[var(--muted)] tracking-[1px]">
            Founding member prices are <strong className="text-[var(--cream)] font-bold">locked forever.</strong> After 100 spots — regular pricing applies to all new members.
          </p>
        </div>
      </section>

      {/* THE ASIL MEMBERSHIP CARD SECTION */}
      <section className="px-6 md:px-16 py-20 bg-gradient-to-b from-[#2A1A0F] to-[#1C120A]">
        <div className="section-tag text-[10px] tracking-[4px] uppercase text-[var(--gold)] mb-5 flex items-center gap-3 reveal">
          <span className="w-6 h-[1px] bg-[var(--gold)] opacity-50 block" />
          The Asil Card
        </div>
        
        <h2 className="section-title font-serif text-[clamp(36px,4vw,58px)] font-light leading-[1.05] text-[var(--cream)] mb-12 reveal">
          A Membership Card<br />
          <em className="italic text-[var(--gold)]">Worth Showing.</em>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-20 items-center mt-12 reveal">
          {/* Customized Member Card Visual */}
          <div className="perspective-[1200px] flex justify-center md:justify-start">
            <div className="w-full max-w-[460px] aspect-[1.586] bg-gradient-to-br from-[#1A0F05] via-[#2A1A0F] to-[#1C120A] border border-[rgba(201,168,76,0.3)] p-8 md:p-10 relative overflow-hidden rounded-lg shadow-[20px_20px_60px_rgba(0,0,0,0.6),-2px_-2px_20px_rgba(201,168,76,0.05)] hover:transform-none transform [transform:rotateY(-8deg)_rotateX(4deg)] transition-all duration-500 ease-out group">
              
              {/* Card Face Design Lines SVG Pattern */}
              <svg className="absolute inset-0 opacity-[0.04] w-full h-full" viewBox="0 0 400 250" fill="none">
                <g stroke="#C9A84C" strokeWidth="0.3">
                  <polygon points="200,5 395,105 395,195 200,245 5,195 5,105" />
                  <circle cx="200" cy="125" r="80" />
                  <circle cx="200" cy="125" r="50" />
                  <line x1="200" y1="5" x2="200" y2="245" />
                  <line x1="5" y1="105" x2="395" y2="195" />
                  <line x1="395" y1="105" x2="5" y2="195" />
                </g>
              </svg>
              
              {/* Shiny Shimmer Reflection Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[rgba(201,168,76,0.05)] to-transparent shimmer-bg" style={{ backgroundSize: '200% 100%' }} />
              
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-[radial-gradient(circle,rgba(201,168,76,0.04)_0%,transparent_70%)] border border-[rgba(201,168,76,0.06)]" />
              
              {/* Chip hardware */}
              <div className="w-11 h-8 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-deep)] rounded-[4px] mb-6 relative overflow-hidden">
                <div className="absolute top-1/2 left-0 right-0 h-[1x] bg-[#1C120A]/30" />
                <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[#1C120A]/30" />
              </div>

              {/* Brand identifier */}
              <div className="absolute top-7 right-8 text-right">
                <div className="font-serif text-[22px] font-light text-[var(--gold)] tracking-[4px]">
                  LAHZA
                </div>
                <small className="font-sans text-[12px] text-[rgba(201,168,76,0.5)] block tracking-[2px]">
                  لحظة
                </small>
              </div>

              {/* Tier indicator */}
              <div className="absolute top-[72px] right-8 text-right text-[9px] tracking-[3px] uppercase text-[rgba(201,168,76,0.5)] font-medium">
                ASIL MEMBER · أصيل
              </div>

              {/* Info elements */}
              <div className="absolute bottom-14 left-10">
                <div className="text-[9px] tracking-[3px] uppercase text-[rgba(245,237,214,0.3)] mb-1 font-medium">
                  FOUNDING MEMBER
                </div>
                <div className="font-serif text-[20px] md:text-[26px] font-light text-[var(--cream)] tracking-[2px] uppercase whitespace-nowrap overflow-hidden max-w-[280px]">
                  {cardHolder}
                </div>
              </div>

              <div className="absolute bottom-7 left-10 flex items-center gap-2">
                <div className="font-serif text-[14px] text-[var(--gold)] tracking-[3px] italic">
                  Asil · أصيل
                </div>
              </div>

              {/* Card numbering */}
              <div className="absolute bottom-7 right-8 text-right">
                <div className="font-mono text-[11px] text-[var(--gold)] tracking-[2px]">
                  {cardNo}
                </div>
                <small className="text-[9px] tracking-[2px] text-[rgba(201,168,76,0.4)] block mt-0.5 font-medium">
                  Limited Edition
                </small>
              </div>
            </div>
          </div>

          {/* Perks explanation column */}
          <div className="flex flex-col gap-6">
            <div className="font-serif text-[36px] font-light text-[var(--cream)]">
              Only <em className="italic text-[var(--gold)]">100</em> Ever Made.
            </div>
            <p className="text-[14px] leading-[1.8] text-[var(--muted)] font-light">
              The Lahza Asil card is not just a membership card. It is a statement. Each card is numbered, personalised, and limited to the founding 100 members. After launch, this card will never be available again at this price or in this form.
            </p>
            <div className="flex flex-col gap-[2px] bg-[var(--border)] overflow-hidden">
              <div className="bg-[#1C120A]/80 py-4 px-5 flex gap-3 items-center text-[13px] text-[var(--muted)] font-light">
                <span className="text-[var(--gold)] text-[10px]">✦</span> Personalised with your name and member number
              </div>
              <div className="bg-[#1C120A]/80 py-4 px-5 flex gap-3 items-center text-[13px] text-[var(--muted)] font-light">
                <span className="text-[var(--gold)] text-[10px]">✦</span> Numbered 1 of 100 — truly limited edition
              </div>
              <div className="bg-[#1C120A]/80 py-4 px-5 flex gap-3 items-center text-[13px] text-[var(--muted)] font-light">
                <span className="text-[var(--gold)] text-[10px]">✦</span> Founding member status locked forever
              </div>
              <div className="bg-[#1C120A]/80 py-4 px-5 flex gap-3 items-center text-[13px] text-[var(--muted)] font-light">
                <span className="text-[var(--gold)] text-[10px]">✦</span> Delivered with exclusive welcome kit
              </div>
              <div className="bg-[#1C120A]/80 py-4 px-5 flex gap-3 items-center text-[13px] text-[var(--muted)] font-light">
                <span className="text-[var(--gold)] text-[10px]">✦</span> Priority access to all community events
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RESERVATION FORM / SPOT REDEMPTION SECTION */}
      <section className="px-6 md:px-16 py-20 bg-[#1C120A]" id="register">
        <div className="section-tag text-[10px] tracking-[4px] uppercase text-[var(--gold)] mb-5 flex items-center gap-3 reveal">
          <span className="w-6 h-[1px] bg-[var(--gold)] opacity-50 block" />
          Reserve Your Spot
        </div>
        
        <h2 className="section-title font-serif text-[clamp(36px,4vw,58px)] font-light leading-[1.05] text-[var(--cream)] mb-12 reveal">
          Claim Your<br /><em className="italic text-[var(--gold)]">Founding Spot.</em>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-20 items-start reveal">
          {/* Information summary column */}
          <div>
            <div className="font-serif text-[72px] font-light text-[var(--gold)] leading-none" id="formSpotsNum">
              {spotsRemaining}
            </div>
            <div className="text-[12px] tracking-[3px] text-[var(--muted)] uppercase mb-8 font-medium">
              Founding Spots Remaining
            </div>
            
            <div className="flex flex-col gap-4">
              <div className="flex gap-3.5 items-start text-[13px] text-[var(--muted)] leading-[1.6] font-light">
                <span className="text-[var(--gold)] mt-[5px]">◆</span>
                <span><strong className="text-[var(--cream)] font-semibold">Price locked forever</strong> — your founding rate never increases, ever</span>
              </div>
              <div className="flex gap-3.5 items-start text-[13px] text-[var(--muted)] leading-[1.6] font-light">
                <span className="text-[var(--gold)] mt-[5px]">◆</span>
                <span><strong className="text-[var(--cream)] font-semibold">3 free coffees</strong> on your first month — our welcome gift to you</span>
              </div>
              <div className="flex gap-3.5 items-start text-[13px] text-[var(--muted)] leading-[1.6] font-light">
                <span className="text-[var(--gold)] mt-[5px]">◆</span>
                <span><strong className="text-[var(--cream)] font-semibold">No payment now</strong> — we confirm your spot and contact you before launch</span>
              </div>
              <div className="flex gap-3.5 items-start text-[13px] text-[var(--muted)] leading-[1.6] font-light">
                <span className="text-[var(--gold)] mt-[5px]">◆</span>
                <span><strong className="text-[var(--cream)] font-semibold">Asil members</strong> receive a personalised physical card delivered to you</span>
              </div>
              <div className="flex gap-3.5 items-start text-[13px] text-[var(--muted)] leading-[1.6] font-light">
                <span className="text-[var(--gold)] mt-[5px]">◆</span>
                <span><strong className="text-[var(--cream)] font-semibold">Zero spam</strong> — we only contact you about your membership</span>
              </div>
            </div>
          </div>

          {/* Form wrapper */}
          <div className="bg-gradient-to-b from-[#2A1A0F] to-[#221509] border border-[var(--border)] p-8 md:p-10 relative">
            {!submitted ? (
              <div id="formContent">
                <div className="font-serif text-[28px] text-[var(--cream)] mb-2">
                  Reserve Your Spot
                </div>
                <p className="text-[13px] text-[var(--muted)] mb-8 font-light">
                  Fill in your details — we will reach out before launch to confirm your membership and lock your price.
                </p>

                {/* Name */}
                <div className="mb-5">
                  <label className="text-[10px] tracking-[3px] uppercase text-[var(--gold)] mb-2 block opacity-80 font-semibold">
                    Full Name
                  </label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      // Instantly reflect on the preview card
                      if (e.target.value.trim()) {
                        setCardHolder(e.target.value.toUpperCase());
                      } else {
                        setCardHolder('YOUR NAME HERE');
                      }
                    }}
                    placeholder="Your full name"
                    className="w-full bg-[#1C120A]/80 border border-[rgba(201,168,76,0.2)] text-[var(--cream)] px-4 py-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-[var(--gold)] placeholder-[rgba(245,237,214,0.25)]"
                    style={{ borderColor: hasNameError ? '#E57373' : undefined }}
                  />
                </div>

                {/* WhatsApp */}
                <div className="mb-5">
                  <label className="text-[10px] tracking-[3px] uppercase text-[var(--gold)] mb-2 block opacity-80 font-semibold">
                    WhatsApp Number
                  </label>
                  <div className="grid grid-cols-[80px_1fr] gap-[2px] bg-[rgba(201,168,76,0.1)]">
                    <div className="bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)] text-[var(--gold)] py-3.5 font-mono text-[14px] flex items-center justify-center border-r-0 select-none">
                      +971
                    </div>
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="50 123 4567"
                      className="w-full bg-[#1C120A]/80 border border-[rgba(201,168,76,0.2)] text-[var(--cream)] px-4 py-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-[var(--gold)] placeholder-[rgba(245,237,214,0.25)]"
                      style={{ 
                        borderLeft: 'none',
                        borderColor: hasPhoneError ? '#E57373' : undefined 
                      }}
                    />
                  </div>
                </div>

                {/* Emirate */}
                <div className="mb-5">
                  <label className="text-[10px] tracking-[3px] uppercase text-[var(--gold)] mb-2 block opacity-80 font-semibold">
                    Emirate
                  </label>
                  <select 
                    value={selectedEmirate}
                    onChange={(e) => {
                      setSelectedEmirate(e.target.value);
                      setSelectedArea(''); // reset area on Emirate shift
                    }}
                    className="w-full bg-[#1C120A]/80 border border-[rgba(201,168,76,0.2)] text-[var(--cream)] px-4 py-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-[var(--gold)] cursor-pointer pr-10"
                    style={{ 
                      borderColor: hasEmirateError ? '#E57373' : undefined,
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23C9A84C' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 16px center',
                      WebkitAppearance: 'none',
                      appearance: 'none'
                    }}
                  >
                    <option value="">Select your Emirate</option>
                    <option value="dubai">Dubai</option>
                    <option value="abudhabi">Abu Dhabi</option>
                    <option value="sharjah">Sharjah</option>
                    <option value="ajman">Ajman</option>
                    <option value="rak">Ras Al Khaimah</option>
                    <option value="fujairah">Fujairah</option>
                    <option value="uaq">Umm Al Quwain</option>
                  </select>
                </div>

                {/* Area */}
                <div className="mb-5">
                  <label className="text-[10px] tracking-[3px] uppercase text-[var(--gold)] mb-2 block opacity-80 font-semibold">
                    Area
                  </label>
                  <select 
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    disabled={!selectedEmirate}
                    className="w-full bg-[#1C120A]/80 border border-[rgba(201,168,76,0.2)] text-[var(--cream)] px-4 py-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-[var(--gold)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer pr-10"
                    style={{ 
                      borderColor: hasAreaError ? '#E57373' : undefined,
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23C9A84C' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 16px center',
                      WebkitAppearance: 'none',
                      appearance: 'none'
                    }}
                  >
                    {!selectedEmirate ? (
                      <option value="">Select Emirate first</option>
                    ) : (
                      <>
                        <option value="">Select your area</option>
                        {EMIRATES_AREAS[selectedEmirate]?.map((a) => (
                          <option key={a} value={a.toLowerCase().replace(/\s/g, '-')}>
                            {a}
                          </option>
                        ))}
                      </>
                    )}
                  </select>
                </div>

                {/* Membership Interest */}
                <div className="mb-7">
                  <label className="text-[10px] tracking-[3px] uppercase text-[var(--gold)] mb-2 block opacity-80 font-semibold">
                    Membership Interest
                  </label>
                  <select 
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    className="w-full bg-[#1C120A]/80 border border-[rgba(201,168,76,0.2)] text-[var(--cream)] px-4 py-3.5 text-[14px] outline-none transition-colors duration-300 focus:border-[var(--gold)] cursor-pointer pr-10"
                    style={{ 
                      borderColor: hasPlanError ? '#E57373' : undefined,
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23C9A84C' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 16px center',
                      WebkitAppearance: 'none',
                      appearance: 'none'
                    }}
                  >
                    <option value="">Select your plan</option>
                    <option value="awal">Lahza Awal — 160 AED/mo (10 credits)</option>
                    <option value="hail">Lahza Hail — 320 AED/mo (20 credits)</option>
                    <option value="asil">Lahza Asil — 480 AED/mo (30 credits + card)</option>
                  </select>
                </div>

                {/* Submit button */}
                <button 
                  onClick={submitForm}
                  className="w-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-deep)] py-4 text-[13px] font-bold tracking-[3px] uppercase text-[#1C120A] rounded-none cursor-pointer hover:scale-[1.01] transition-transform duration-300 transform active:scale-[0.99]"
                >
                  Reserve My Founding Spot ✦
                </button>
                
                <p className="text-[11px] text-[rgba(245,237,214,0.25)] text-center mt-3.5 tracking-[1px] select-none">
                  No payment required now · We contact you before launch · Spots reserved in order
                </p>
              </div>
            ) : (
              // On-Success template matching original high fidelity mock
              <div className="text-center py-10 transition-opacity duration-500 ease-in-out">
                <div className="text-[48px] text-[var(--gold)] mb-5 block">
                  ✦
                </div>
                <div className="font-serif text-[36px] text-[var(--cream)] mb-3">
                  You're In.
                </div>
                <div className="font-serif text-[56px] md:text-[64px] text-[var(--gold)] my-4 leading-none font-light">
                  {successId}
                </div>
                <p className="text-[14px] text-[var(--muted)] leading-[1.7] max-w-sm mx-auto font-light">
                  Your founding spot is reserved. We will reach out on WhatsApp before launch to confirm your membership and lock in your price forever.
                  <br /><br />
                  <strong className="text-[var(--gold)] font-bold">Welcome to Lahza.</strong>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* LAUNCH LOCATION AREAS AND PARTNER INFO */}
      <div className="areas-section px-6 md:px-16 py-20 border-t border-[var(--border)] reveal">
        <div className="flex justify-between items-center flex-wrap gap-8">
          <div className="text-[10px] tracking-[4px] uppercase text-[var(--muted)] font-medium">
            Launching In
          </div>
          <div className="flex gap-4 flex-wrap">
            <div className="text-[12px] tracking-[2px] text-[var(--sand)] px-4 py-2 border border-[var(--border)] bg-[#1C120A]/40">
              JLT · Dubai
            </div>
            <div className="text-[12px] tracking-[2px] text-[var(--sand)] px-4 py-2 border border-[var(--border)] bg-[#1C120A]/40">
              DIFC · Dubai
            </div>
            <div className="text-[12px] tracking-[2px] text-[var(--sand)] px-4 py-2 border border-[var(--border)] bg-[#1C120A]/40">
              Business Bay · Dubai
            </div>
            <div className="text-[12px] tracking-[2px] text-[var(--sand)] px-4 py-2 border border-[var(--border)] bg-[#1C120A]/40">
              Downtown · Dubai
            </div>
            <div className="text-[12px] tracking-[2px] text-[var(--sand)] px-4 py-2 border border-[var(--border)] bg-[#1C120A]/40">
              Dubai Marina
            </div>
            <div className="text-[12px] tracking-[2px] text-[var(--sand)] px-4 py-2 border border-[var(--border)] bg-[#1C120A]/40">
              More Coming Soon
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="px-6 md:px-16 py-12 border-t border-[var(--border)] flex flex-col md:flex-row justify-between items-center gap-5">
        <div className="font-serif text-[28px] font-light text-[var(--gold)] tracking-[4px] uppercase text-center md:text-left">
          LAHZA
          <small className="font-sans text-[10px] text-[var(--sand)] block tracking-[3px] opacity-50 uppercase mt-0.5 font-light normal-case">
            لحظة · Savor the Moment
          </small>
        </div>
        <p className="footer-copy text-[11px] text-[rgba(245,237,214,0.2)] tracking-[1px] text-center md:text-right">
          © {new Date().getFullYear()} Lahza · Dubai, UAE · Pre-Launch
        </p>
      </footer>
    </div>
  );
}
