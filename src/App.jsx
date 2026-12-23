import React, { useState, useEffect, useRef } from 'react';
import { INVITATION_DATA } from './invitationData';
import { db, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from './firebase';

export default function App() {
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [doves, setDoves] = useState([]);
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });

  // Gallery photos from invitationData
  const galleryPhotos = INVITATION_DATA.gallery?.photos || [
    { id: 1, src: INVITATION_DATA.images?.couple || "/pic1.jpg", fallback: "/images/pic1.jpg", alt: INVITATION_DATA.scriptNames || "Soha & Mohamed" }
  ];

  // RSVP Form & Real-time State
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpAttendance, setRsvpAttendance] = useState('attending'); // 'attending' or 'not_attending'
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const [guestList, setGuestList] = useState([]);
  const [isLoadingGuests, setIsLoadingGuests] = useState(true);
  const [guestFilter, setGuestFilter] = useState('all'); // 'all', 'attending', 'wishes'

  // Helper for message timestamp
  const formatTime = (createdAt) => {
    if (!createdAt) return 'Just now';
    try {
      const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
      const now = new Date();
      const diffSec = Math.floor((now - date) / 1000);
      if (diffSec < 60) return 'Just now';
      if (diffSec < 3600) {
        const mins = Math.floor(diffSec / 60);
        return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`;
      }
      if (diffSec < 86400) {
        const hrs = Math.floor(diffSec / 3600);
        return `${hrs} ${hrs === 1 ? 'hour' : 'hours'} ago`;
      }
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  const filteredGuests = guestList.filter((item) => {
    if (guestFilter === 'attending') return item.attendance === 'attending';
    if (guestFilter === 'wishes') return Boolean(item.message && item.message.trim().length > 0);
    return true;
  });

  // Real-time listener for RSVPs from Firebase Firestore
  useEffect(() => {
    let unsubscribe = () => {};
    try {
      const q = query(collection(db, "rsvps"), orderBy("createdAt", "desc"));
      unsubscribe = onSnapshot(
        q, 
        (snapshot) => {
          const list = [];
          snapshot.forEach((doc) => {
            list.push({ id: doc.id, ...doc.data() });
          });
          setGuestList(list);
          setIsLoadingGuests(false);
        }, 
        (err) => {
          console.warn("Firestore onSnapshot error:", err);
          setIsLoadingGuests(false);
        }
      );
    } catch (e) {
      console.error("Firebase init error:", e);
      setIsLoadingGuests(false);
    }
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;

    setIsSubmitting(true);
    setRsvpError('');

    try {
      await addDoc(collection(db, "rsvps"), {
        name: rsvpName.trim(),
        attendance: rsvpAttendance,
        message: rsvpMessage.trim(),
        createdAt: serverTimestamp()
      });
      setRsvpSubmitted(true);
      setRsvpName('');
      setRsvpMessage('');
    } catch (error) {
      console.error("Error submitting RSVP:", error);
      setRsvpError(INVITATION_DATA.rsvp?.errorMessage || "Unable to submit your RSVP. Please check your internet connection or database settings.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetRsvp = () => {
    setRsvpSubmitted(false);
    setRsvpName('');
    setRsvpMessage('');
    setRsvpError('');
  };

  const audioRef = useRef(null);

  // Countdown timer calculation
  useEffect(() => {
    function calcTime() {
      const target = new Date(INVITATION_DATA.schedule.targetDateTime).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setCountdown({ days: '00', hours: '00', minutes: '00', seconds: '00' });
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdown({
        days: String(d).padStart(2, '0'),
        hours: String(h).padStart(2, '0'),
        minutes: String(m).padStart(2, '0'),
        seconds: String(s).padStart(2, '0')
      });
    }

    calcTime();
    const interval = setInterval(calcTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle music toggle
  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn('Audio play prevented', err);
      });
    }
  };

  // Trigger envelope opening (Large flock of 14 doves)
  const handleOpenEnvelope = () => {
    // 1. Play background music
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => console.warn(err));
    }

    // 2. Launch large flock of flying doves across the sky
    const flock = [
      { id: 1, left: '46%', top: '50%', scale: 0.8, anim: 'flyDoveLeftMid 3.4s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0s' },
      { id: 2, left: '50%', top: '48%', scale: 1.05, anim: 'flyDoveCenterUp 3.2s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0.15s' },
      { id: 3, left: '53%', top: '51%', scale: 0.85, anim: 'flyDoveRightMid 3.6s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0.25s' },
      { id: 4, left: '42%', top: '46%', scale: 0.75, anim: 'flyDoveLeftFar 3.8s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0.35s' },
      { id: 5, left: '56%', top: '49%', scale: 0.9, anim: 'flyDoveRightFar 3.5s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0.45s' },
      { id: 6, left: '48%', top: '53%', scale: 1.15, anim: 'flyDoveCenterUp 3.3s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0.6s' },
      { id: 7, left: '44%', top: '47%', scale: 0.7, anim: 'flyDoveLeftMid 4.0s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0.75s' },
      { id: 8, left: '54%', top: '52%', scale: 0.8, anim: 'flyDoveRightMid 3.9s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 0.85s' },
      { id: 9, left: '49%', top: '50%', scale: 1.1, anim: 'flyDoveCenterUp 3.4s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 1.0s' },
      { id: 10, left: '41%', top: '48%', scale: 0.65, anim: 'flyDoveLeftFar 4.2s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 1.15s' },
      { id: 11, left: '57%', top: '51%', scale: 0.75, anim: 'flyDoveRightFar 4.1s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 1.25s' },
      { id: 12, left: '47%', top: '52%', scale: 0.95, anim: 'flyDoveLeftMid 3.7s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 1.4s' },
      { id: 13, left: '52%', top: '49%', scale: 0.85, anim: 'flyDoveRightMid 3.8s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 1.55s' },
      { id: 14, left: '50%', top: '51%', scale: 1.0, anim: 'flyDoveCenterUp 3.5s cubic-bezier(0.2, 0.8, 0.4, 1) forwards 1.7s' }
    ];
    setDoves(flock);

    // Clean up doves after flight
    setTimeout(() => {
      setDoves([]);
    }, 6000);

    // 3. Reveal the invitation sheet
    setIsOpened(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="royal-app" dir="ltr">
      {/* Background Audio */}
      <audio ref={audioRef} src={INVITATION_DATA.audioTrack} loop preload="auto" />

      {/* Floating Music Button (Matching screenshot) */}
      <button 
        className={`floating-music-btn ${isPlaying ? 'playing' : ''}`}
        onClick={toggleMusic}
        title={isPlaying ? "Pause music" : "Play music"}
      >
        <div className="music-bars">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </button>

      {/* Bottom-Left Brand Watermark Logo */}
      <a
        href={INVITATION_DATA.watermark?.url || "https://www.tiktok.com/@moment_makerr?_r=1&_t=ZS-9C97jr8qHmn"}
        target="_blank"
        rel="noopener noreferrer"
        className="brand-watermark-link"
        title="Moment Maker"
        aria-label="Moment Maker TikTok"
      >
        <img
          src={INVITATION_DATA.watermark?.logo || "/Mlogo.jpg"}
          alt={INVITATION_DATA.watermark?.alt || "Moment Maker"}
          className="brand-watermark-img"
        />
      </a>

      {/* Flying Doves Animation Layer */}
      {doves.length > 0 && (
        <div className="doves-flight-layer" aria-hidden="true">
          {doves.map(d => (
            <img 
              key={d.id}
              src={INVITATION_DATA.images?.dove || "/dove.png"} 
              alt="White dove" 
              className="flying-dove-item"
              onError={(e) => {
                if (!e.currentTarget.dataset.retried) {
                  e.currentTarget.dataset.retried = "1";
                  e.currentTarget.src = "/images/dove.png";
                }
              }}
              style={{
                left: d.left,
                top: d.top,
                animation: d.anim,
                transform: `scale(${d.scale})`
              }}
            />
          ))}
        </div>
      )}

      {/* ====================================================== */}
      {/* SCREEN 1: NEW ENVELOPE (MATCHING USER REFERENCE IMAGE) */}
      {/* ====================================================== */}
      <section className={`envelope-stage ${isOpened ? 'opened' : ''}`}>
        <div className="envelope-wrapper">
          <p className="envelope-top-subtitle">{INVITATION_DATA.envelopeHeader}</p>
          
          {/* Cursive Italic English Script Names */}
          <h1 className="envelope-names-script">
            {INVITATION_DATA.scriptNames}
          </h1>

          {/* Centered Envelope Image */}
          <div className="envelope-image-box" onClick={handleOpenEnvelope}>
            <img 
              src={INVITATION_DATA.images?.envelope || "/envelope.png"} 
              alt="Wedding contract invitation envelope" 
              className="envelope-img" 
              onError={(e) => {
                if (!e.currentTarget.dataset.retried) {
                  e.currentTarget.dataset.retried = "1";
                  e.currentTarget.src = "/images/envelope.png";
                }
              }}
            />
          </div>

          {/* "Click here to open" */}
          <div className="click-to-open-text" onClick={handleOpenEnvelope}>
            Click <span className="underlined">here</span> to open the invitation
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* SCREEN 2: THE ROYAL INVITATION CARD (FULLSCREEN)       */}
      {/* ====================================================== */}
      <main className="invitation-fullscreen-container">
        <article className="invitation-sheet">

          {/* SIDE LACE BORDERS */}
          <div className="side-lace-border side-lace-left" aria-hidden="true"></div>
          <div className="side-lace-border side-lace-right" aria-hidden="true"></div>

          {/* TOP-LEFT: Royal Curtain Drape (Anchored high so it never blocks text) */}
          <div className="header-drape-left">
            <img 
              src={INVITATION_DATA.images?.curtain || "/curtain.png"} 
              alt="Velvet curtain drape" 
              onError={(e) => {
                if (!e.currentTarget.dataset.retried) {
                  e.currentTarget.dataset.retried = "1";
                  e.currentTarget.src = "/images/curtain.png";
                }
              }}
            />
          </div>

          {/* TOP-RIGHT: Elegant Rose Bouquet */}
          <div className="header-bouquet-right">
            <img 
              src={INVITATION_DATA.images?.bouquet || "/bouquet.png"} 
              alt="Royal rose bouquet" 
              onError={(e) => {
                if (!e.currentTarget.dataset.retried) {
                  e.currentTarget.dataset.retried = "1";
                  e.currentTarget.src = "/images/bouquet.png";
                }
              }}
            />
          </div>

          {/* MAIN INVITATION CONTENT (With plenty of top padding to breathe) */}
          <div className="sheet-inner">


            {/* 2. INVITATION WELCOME MESSAGE */}
            <p className="invitation-intro-msg invitation-english-intro">{INVITATION_DATA.welcomeMessage}</p>

            <div className="chic-divider">
              <span className="divider-line"></span>
              <span className="divider-diamond"></span>
              <span className="divider-line"></span>
            </div>

            {/* 3. GROOM & BRIDE NAMES (BURGUNDY SCRIPT TYPOGRAPHY) */}
            <section className="names-container">
              <div className="person-block">
                <h2 className="person-title-script">{INVITATION_DATA.groom.name}</h2>
                <span className="person-role-tag">{INVITATION_DATA.groom.subtitle}</span>
              </div>

              <div className="ampersand-sign">&amp;</div>

              <div className="person-block">
                <h2 className="person-title-script">{INVITATION_DATA.bride.name}</h2>
                <span className="person-role-tag">{INVITATION_DATA.bride.subtitle}</span>
              </div>
            </section>

            <div className="chic-divider">
              <span className="divider-line"></span>
              <span className="divider-diamond"></span>
              <span className="divider-line"></span>
            </div>

            {/* 4. PHOTO GALLERY */}
            <section className="photo-gallery-section">
              <h4 className="gallery-section-title">{INVITATION_DATA.gallery?.title || "Our Moment"}</h4>

              {galleryPhotos.length >= 3 ? (
                <div className="gallery-collage-grid" dir="ltr">
                  <div className="collage-photo-card collage-large">
                    <img 
                      src={galleryPhotos[0].src} 
                      alt={galleryPhotos[0].alt || "Soha & Mohamed"} 
                      onError={(e) => {
                        if (!e.currentTarget.dataset.retried && galleryPhotos[0].fallback) {
                          e.currentTarget.dataset.retried = "1";
                          e.currentTarget.src = galleryPhotos[0].fallback;
                        }
                      }}
                    />
                  </div>
                  <div className="collage-photo-card collage-small">
                    <img 
                      src={galleryPhotos[1].src} 
                      alt={galleryPhotos[1].alt || "Soha & Mohamed"} 
                      onError={(e) => {
                        if (!e.currentTarget.dataset.retried && galleryPhotos[1].fallback) {
                          e.currentTarget.dataset.retried = "1";
                          e.currentTarget.src = galleryPhotos[1].fallback;
                        }
                      }}
                    />
                  </div>
                  <div className="collage-photo-card collage-small">
                    <img 
                      src={galleryPhotos[2].src} 
                      alt={galleryPhotos[2].alt || "Soha & Mohamed"} 
                      onError={(e) => {
                        if (!e.currentTarget.dataset.retried && galleryPhotos[2].fallback) {
                          e.currentTarget.dataset.retried = "1";
                          e.currentTarget.src = galleryPhotos[2].fallback;
                        }
                      }}
                    />
                  </div>
                </div>
              ) : galleryPhotos.length === 2 ? (
                <div className="gallery-two-grid" dir="ltr">
                  {galleryPhotos.map((photo, idx) => (
                    <div key={photo.id || idx} className="gallery-two-card">
                      <img 
                        src={photo.src} 
                        alt={photo.alt || `Wedding photo ${idx + 1}`} 
                        onError={(e) => {
                          if (!e.currentTarget.dataset.retried && photo.fallback) {
                            e.currentTarget.dataset.retried = "1";
                            e.currentTarget.src = photo.fallback;
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="gallery-single-grid" dir="ltr">
                  {galleryPhotos.slice(0, 1).map((photo, idx) => (
                    <div key={photo.id || idx} className="gallery-single-card">
                      <img 
                        src={photo.src} 
                        alt={photo.alt || `Wedding photo ${idx + 1}`} 
                        onError={(e) => {
                          if (!e.currentTarget.dataset.retried && photo.fallback) {
                            e.currentTarget.dataset.retried = "1";
                            e.currentTarget.src = photo.fallback;
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="chic-divider">
              <span className="divider-line"></span>
              <span className="divider-diamond"></span>
              <span className="divider-line"></span>
            </div>

            {/* 5. EVENT TIMING & DATE */}
            <section className="event-timing-section">
              <p className="timing-intro-label">{INVITATION_DATA.schedule.heading}</p>
              <h3 className="timing-big-hour">
                {INVITATION_DATA.schedule.timeDisplay}
              </h3>

              <div className="timing-date-row">
                <span>{INVITATION_DATA.schedule.dateDayName}</span>
                <span>|</span>
                <span className="date-day-num">{INVITATION_DATA.schedule.dateDayNumber}</span>
                <span>|</span>
                <span>{INVITATION_DATA.schedule.dateMonthYear}</span>
              </div>

            </section>

            <div className="chic-divider">
              <span className="divider-line"></span>
              <span className="divider-diamond"></span>
              <span className="divider-line"></span>
            </div>

            {/* 6. COUNTDOWN TIMER (LTR: DAYS, HOURS, MINUTES, SECONDS) */}
            <section className="countdown-container-elegant" dir="ltr">
              <h4 className="countdown-title-tag">— Countdown —</h4>
              <div className="countdown-grid-four" dir="ltr">
                <div className="countdown-unit-col">
                  <span className="unit-number-serif">{countdown.days}</span>
                  <span className="unit-label-caps">Days</span>
                </div>
                <div className="countdown-unit-col">
                  <span className="unit-number-serif">{countdown.hours}</span>
                  <span className="unit-label-caps">Hours</span>
                </div>
                <div className="countdown-unit-col">
                  <span className="unit-number-serif">{countdown.minutes}</span>
                  <span className="unit-label-caps">Minutes</span>
                </div>
                <div className="countdown-unit-col">
                  <span className="unit-number-serif">{countdown.seconds}</span>
                  <span className="unit-label-caps">Seconds</span>
                </div>
              </div>
            </section>

            <div className="chic-divider">
              <span className="divider-line"></span>
              <span className="divider-diamond"></span>
              <span className="divider-line"></span>
            </div>

            {/* 7. LOCATION & MAP */}
            <section className="location-elegant-section">
              <h4 className="location-title-tag">{INVITATION_DATA.location.title}</h4>
              <h3 className="venue-name-bold">{INVITATION_DATA.location.venueName}</h3>
              {INVITATION_DATA.location.hotelName && (
                <p className="hotel-name-sub">{INVITATION_DATA.location.hotelName}</p>
              )}
              {INVITATION_DATA.location.address && (
                <p className="address-full-text">{INVITATION_DATA.location.address}</p>
              )}

              {/* Direct Maps App Button */}
              {INVITATION_DATA.location.mapEmbedIframe && (
                <div className="map-royal-card">
                  <iframe
                    src={INVITATION_DATA.location.mapEmbedIframe}
                    title="Wedding venue map"
                    loading="lazy"
                    allowFullScreen
                  ></iframe>
                </div>
              )}

              {(INVITATION_DATA.location.mapUrl || INVITATION_DATA.location.googleMapsUrl) && (
                <a
                  href={INVITATION_DATA.location.mapUrl || INVITATION_DATA.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="view-map-link-btn"
                >
                  <span>{INVITATION_DATA.location.openMapText || "Open in Google Maps"}</span>
                </a>
              )}
            </section>

            <div className="chic-divider">
              <span className="divider-line"></span>
              <span className="divider-diamond"></span>
              <span className="divider-line"></span>
            </div>

            {/* 9. RSVP SECTION (REALTIME FIREBASE SYNC) */}
            <section className="rsvp-section">
              <h4 className="rsvp-title">{INVITATION_DATA.rsvp?.title || "RSVP"}</h4>
              <p className="rsvp-subtitle">{INVITATION_DATA.rsvp?.subtitle || "Kindly confirm your attendance and leave a warm wish"}</p>

              <div className="rsvp-card-box">
                {rsvpSubmitted ? (
                  <div className="rsvp-success-card">
                    <span className="rsvp-success-icon">💌</span>
                    <h5 className="rsvp-success-heading">
                      {INVITATION_DATA.rsvp?.successHeading || "Thank You!"}
                    </h5>
                    <p className="rsvp-success-text">
                      {INVITATION_DATA.rsvp?.successMessage || "Your response has been saved with love for Soha & Mohamed ❤️"}
                    </p>
                    <button 
                      type="button" 
                      className="rsvp-reset-btn"
                      onClick={handleResetRsvp}
                    >
                      {INVITATION_DATA.rsvp?.resetText || "Send Another Response"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit}>
                    {/* Error Banner if any */}
                    {rsvpError && (
                      <div className="rsvp-error-banner">
                        {rsvpError}
                      </div>
                    )}

                    {/* Attendance Choice Buttons */}
                    <div className="rsvp-attendance-row">
                      <button
                        type="button"
                        className={`attendance-chip ${rsvpAttendance === 'attending' ? 'active' : ''}`}
                        onClick={() => setRsvpAttendance('attending')}
                      >
                        {INVITATION_DATA.rsvp?.attendText || "✓ Joyfully Accepts"}
                      </button>
                      <button
                        type="button"
                        className={`attendance-chip ${rsvpAttendance === 'not_attending' ? 'active' : ''}`}
                        onClick={() => setRsvpAttendance('not_attending')}
                      >
                        {INVITATION_DATA.rsvp?.notAttendText || "✕ Regretfully Declines"}
                      </button>
                    </div>

                    {/* Name Input */}
                    <div className="rsvp-form-group">
                      <input 
                        id="rsvp-name"
                        type="text" 
                        className="rsvp-input"
                        placeholder={INVITATION_DATA.rsvp?.namePlaceholder || "Full Name"}
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        required
                        dir="auto"
                      />
                    </div>

                    {/* Message for Couple */}
                    <div className="rsvp-form-group">
                      <textarea 
                        id="rsvp-message"
                        className="rsvp-textarea"
                        placeholder={INVITATION_DATA.rsvp?.messagePlaceholder || "Write a lovely wedding wish for Soha & Mohamed..."}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        rows="3"
                        dir="auto"
                      ></textarea>
                    </div>

                    {/* Submit Button */}
                    <button 
                      type="submit" 
                      className="rsvp-submit-btn" 
                      disabled={isSubmitting}
                      style={{ opacity: isSubmitting ? 0.7 : 1 }}
                    >
                      {isSubmitting ? (INVITATION_DATA.rsvp?.submittingText || "Sending...") : (INVITATION_DATA.rsvp?.submitText || "Confirm Attendance")}
                    </button>
                  </form>
                )}
              </div>
            </section>

            <div className="chic-divider">
              <span className="divider-line"></span>
              <span className="divider-diamond"></span>
              <span className="divider-line"></span>
            </div>

            {/* 10. GUESTBOOK & WISHES SECTION (SEPARATE DEDICATED SECTION) */}
            <section className="guestbook-section">
              <h4 className="guestbook-title">Guestbook &amp; Wishes</h4>
              <p className="guestbook-subtitle">Warm words and blessings from family and friends</p>

              {/* Stats Bar */}
              <div className="guestbook-stats-bar">
                <div className="guestbook-stat-item">
                  <span className="stat-icon">💌</span>
                  <span className="stat-text"><strong>{guestList.length}</strong> Responses</span>
                </div>
                <div className="stat-divider">·</div>
                <div className="guestbook-stat-item">
                  <span className="stat-icon">🥂</span>
                  <span className="stat-text"><strong>{guestList.filter(g => g.attendance === 'attending').length}</strong> Attending</span>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="guestbook-filter-tabs">
                <button 
                  type="button" 
                  className={`guestbook-tab ${guestFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setGuestFilter('all')}
                >
                  All ({guestList.length})
                </button>
                <button 
                  type="button" 
                  className={`guestbook-tab ${guestFilter === 'attending' ? 'active' : ''}`}
                  onClick={() => setGuestFilter('attending')}
                >
                  Attending ({guestList.filter(g => g.attendance === 'attending').length})
                </button>
                <button 
                  type="button" 
                  className={`guestbook-tab ${guestFilter === 'wishes' ? 'active' : ''}`}
                  onClick={() => setGuestFilter('wishes')}
                >
                  Wishes ({guestList.filter(g => g.message && g.message.trim().length > 0).length})
                </button>
              </div>

              {/* Guestbook Wall Container */}
              <div className="guestbook-wall-box">
                {isLoadingGuests ? (
                  <div className="guestbook-loading-state">
                    <span className="guestbook-loading-spinner">✨</span>
                    <p>Loading wishes...</p>
                  </div>
                ) : filteredGuests.length === 0 ? (
                  <div className="guestbook-empty-state">
                    <span className="empty-state-icon">✍️</span>
                    <h5 className="empty-state-heading">No wishes yet</h5>
                    <p className="empty-state-text">
                      {guestFilter === 'all' 
                        ? "Be the first to confirm your attendance and leave a warm wish for Soha & Mohamed!" 
                        : "No entries in this category yet."}
                    </p>
                  </div>
                ) : (
                  <div className="guestbook-cards-scroll">
                    {filteredGuests.map((item) => {
                      const firstLetter = item.name ? item.name.trim().charAt(0).toUpperCase() : 'G';
                      const isAttending = item.attendance === 'attending';

                      return (
                        <div key={item.id} className="guestbook-card">
                          {/* Top Row: Avatar + Name + Time + Status Badge */}
                          <div className="guestbook-card-header">
                            <div className="guest-info-group">
                              <div className="guest-avatar-circle" aria-hidden="true">
                                {firstLetter}
                              </div>
                              <div className="guest-meta">
                                <h5 className="guest-name-text">{item.name}</h5>
                                <span className="guest-time-text">{formatTime(item.createdAt)}</span>
                              </div>
                            </div>

                            <span className={`guestbook-badge ${isAttending ? 'attending' : 'not-attending'}`}>
                              {isAttending ? '✓ Attending' : '✕ Declined'}
                            </span>
                          </div>

                          {/* Message Body */}
                          {item.message && item.message.trim().length > 0 ? (
                            <div className="guest-message-box">
                              <span className="quote-mark start">“</span>
                              <p className="guest-message-content">{item.message}</p>
                              <span className="quote-mark end">”</span>
                            </div>
                          ) : (
                            <div className="guest-quick-confirmation">
                              <span>{isAttending ? "🎉 Confirmed attendance to celebrate with the couple!" : "Wishing Soha & Mohamed endless happiness."}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>



            {/* RE-OPEN ENVELOPE BUTTON */}
            <button 
              className="reopen-envelope-chip" 
              onClick={() => {
                setIsOpened(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span>↩ Reopen Envelope</span>
            </button>

          </div>
        </article>
      </main>
    </div>
  );
}
