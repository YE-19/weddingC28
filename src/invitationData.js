/**
 * =========================================================================
 * WEDDING CONTRACT INVITATION CONFIGURATION (Soha & Mohamed)
 * =========================================================================
 */

export const INVITATION_DATA = {
  // =========================================================================
  // 📸 IMAGES
  // =========================================================================
  images: {
    // Couple photo (single photo: pic1)
    couple: "/pic1.jpg",
    gallery1: "/pic1.jpg",

    // Decorative assets
    children: "/children.png",
    envelope: "/envelope.png",
    curtain: "/curtain.png",
    bouquet: "/bouquet.png",
    dove: "/dove.png",
  },

  // Envelope cover header
  envelopeHeader: "You are cordially invited to the wedding contract ceremony of",

  // Names on the envelope cover
  scriptNames: "Soha & Mohamed",

  // Invitation header
  headerTitle: "Wedding Contract Celebration",

  // Groom-to-Be
  groom: {
    name: "Mohamed",
    subtitle: "Groom"
  },

  // Bride-to-Be
  bride: {
    name: "Soha",
    subtitle: "Bride"
  },

  // Welcome message
  welcomeMessage: "With joyful hearts, we invite you to celebrate our wedding contract ceremony and share this unforgettable evening with us.",

  // Photo Gallery (Single photo: pic1)
  gallery: {
    title: "Our Moment",
    photos: [
      { id: 1, src: "/pic1.jpg", fallback: "/images/pic1.jpg", alt: "Soha & Mohamed" }
    ],
    photoMainPortrait: "/pic1.jpg",
  },

  // Date & Time (Countdown target: January 1, 2027 at 7:00 PM)
  schedule: {
    heading: "The wedding contract ceremony begins at:",
    timeDisplay: "7:00 PM",
    dateDayName: "Friday",
    dateDayNumber: "1",
    dateMonthYear: "January 2027",
    targetDateTime: "2027-01-01T19:00:00"
  },

  // Venue
  location: {
    title: "Venue & Location",
    venueName: "At Home",
    address: "Ezbet Arafa, Tamiya, Fayoum",
    mapUrl: "https://maps.app.goo.gl/Jt55mLZ3oHMwSXnB6?g_st=ic",
    googleMapsUrl: "https://maps.app.goo.gl/Jt55mLZ3oHMwSXnB6?g_st=ic",
    mapEmbedIframe: "https://maps.google.com/maps?q=31.1961693,29.917184&hl=en&z=17&output=embed",
    openMapText: "Open in Google Maps"
  },

  // RSVP & Wishes
  rsvp: {
    title: "RSVP",
    subtitle: "Kindly confirm your attendance and leave a warm wish",
    namePlaceholder: "Full Name",
    messagePlaceholder: "Write a lovely wedding wish for Soha & Mohamed...",
    submitText: "Confirm Attendance",
    submittingText: "Sending...",
    attendText: "✓ Joyfully Accepts",
    notAttendText: "✕ Regretfully Declines",
    successHeading: "Thank You!",
    successMessage: "Your response has been saved with love for Soha & Mohamed ❤️",
    resetText: "Send Another Response",
    errorMessage: "Unable to submit your RSVP. Please check your internet connection or database settings."
  },

  // Background Music
  audioTrack: "/song.mp3",

  // Brand Watermark
  watermark: {
    logo: "/Mlogo.jpg",
    url: "https://www.tiktok.com/@moment_makerr?_r=1&_t=ZS-9C97jr8qHmn",
    alt: "Moment Maker"
  }
};
