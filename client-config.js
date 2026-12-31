/**
 * ============================================================================
 * CLIENT CONFIGURATION FILE (Wedding & Celebration Invitation)
 * ============================================================================
 * Edit any details below (names, dates, venues, music, photos, map pins)
 * and save. Reload the page to see your changes immediately.
 *
 * HOW TO ADD ANOTHER EVENT (e.g., Haldi, Mehendi, Sangeet, Aiburobhat):
 *   1. Scroll down to `events: [ ... ]`
 *   2. Copy one of the ready-made templates (or any existing event block `{ ... }`)
 *   3. Edit its `id`, `title`, `desc`, `date`, `time`, `venue`, and `rsvpLabel`
 *   4. It will automatically appear in:
 *        - "The Blessed Celebrations" scroll cards (EVENT 1, 2, 3...)
 *        - The vintage car route timeline
 *        - The RSVP checkboxes ("Which celebration(s) will you join?")
 *        - Google Maps directions & Add to Calendar buttons
 * ============================================================================
 */
window.CLIENT_CONFIG = {
  // 1. COUPLE & FAMILY DETAILS
  couple: {
    groomName: 'Ankan Paul',
    brideName: 'Silky Bose',
    groomParents: 'Late Mr. Ramendra Narayan Paul & Mrs. Namita Paul',
    brideParents: 'Mr. Shyamal Kr. Bose & Mrs. Srabani Bose',
    groomPhoto: 'assets/groom.jpg',
    bridePhoto: 'assets/bride.jpg',
    hashtag: '#ForeverTogether',
    coupleQuote:
      '“Two hearts, one beautiful journey — tied with a sacred thread and a garland of jasmine.”',
    pageTitle: 'Ankan & Silky — Bengali Royal Wedding Invitation',
    metaDescription:
      'The Wedding & Reception Invitation of Ankan Paul and Silky Bose — JN Palace, Ghatsila & Pride Plaza, Kolkata.',
  },

  // 2. MAIN WEDDING DATE (Controls Scratch Card, Live Countdown & Footer)
  wedding: {
    date: '2027-02-22', // Format: YYYY-MM-DD
    countdownTime: '19:00:00+05:30', // 24-hr IST time for countdown target
    mainVenue: 'JN Palace, Ghatsila',
    footerThanks: '“Thank You for Being Part of Our Celebration”',
    footerPrimaryLabel: 'Wedding',
    footerSecondaryLine: 'Wed, 24 Feb 2027 • Reception • Pride Plaza, Kolkata',
    footerBrand: '✦ Wedding & Reception Invitation ✦',
  },

  // 3. ENTRANCE DOORS & HERO LABELS
  entrance: {
    topMantra: '|| SHRI GANESHAYA NAMAH ||',
    leftDoorWord: 'SHUBH',
    rightDoorWord: 'BIBAHO',
    tapLabel: 'Tap to Open',
    eyebrow: 'THE WEDDING INVITATION OF',
  },

  // 4. BACKGROUND MUSIC
  music: {
    src: 'assets/wedding-song.mp3',
    startAtSeconds: 10, // Playback starts (and loops) from this second
    volume: 0.85, // Range: 0.0 to 1.0
  },

  // 5. EVENTS SCHEDULE (Add Haldi, Mehendi, Sangeet, Reception, or any event!)
  events: [
    {
      id: 'bibaho',
      title: 'Wedding',
      rsvpLabel: 'Wedding (22 Feb)',
      desc: 'Shubho Drishti, Mala Badal, and Saat Paak under the floral Chadnatola mandap.',
      date: '22 February 2027',
      time: '7:00 PM',
      venue: 'JN Palace, Ghatsila',
      mapQuery: 'JN Palace, Ghatsila',
      calStart: '20270222T190000',
      calEnd: '20270223T010000',
      usesMainDate: true, // Syncs automatically with wedding.date & wedding.mainVenue
      defaultChecked: true, // Pre-checked in the RSVP form
    },
    {
      id: 'boubhat',
      title: 'Reception',
      rsvpLabel: 'Reception (24 Feb)',
      desc: 'An elegant evening to greet the newlyweds and share a festive Boubhat feast.',
      date: '24 February 2027',
      time: '7:00 PM',
      venue: 'Pride Plaza, Kolkata',
      mapQuery: 'Pride Plaza Hotel, Kolkata',
      calStart: '20270224T190000',
      calEnd: '20270224T230000',
      usesMainDate: false,
      defaultChecked: false,
    },

    /* ------------------------------------------------------------------------
     * OPTIONAL EVENT TEMPLATES — Uncomment any block below (or duplicate it)
     * to attach Haldi, Mehendi, Sangeet, Aiburobhat, or any custom event!
     * ------------------------------------------------------------------------
    {
      id: 'haldi',
      title: 'Haldi',
      rsvpLabel: 'Haldi (21 Feb)',
      desc: 'Sacred Gaye Holud blessings with turmeric, marigolds, and joyful music.',
      date: '21 February 2027',
      time: '10:30 AM',
      venue: 'JN Palace, Ghatsila',
      mapQuery: 'JN Palace, Ghatsila',
      calStart: '20270221T103000',
      calEnd: '20270221T140000',
      defaultChecked: false,
    },
    {
      id: 'mehendi',
      title: 'Mehendi & Sangeet',
      rsvpLabel: 'Mehendi (21 Feb)',
      desc: 'Henna motifs, traditional folk songs, and an evening of celebration.',
      date: '21 February 2027',
      time: '6:00 PM',
      venue: 'JN Palace Courtyard, Ghatsila',
      mapQuery: 'JN Palace, Ghatsila',
      calStart: '20270221T180000',
      calEnd: '20270221T223000',
      defaultChecked: false,
    },
    */
  ],

  // 6. BLESSED MOMENTS PHOTO GALLERY
  galleryPhotos: [
    { src: 'assets/moment-4.jpg', caption: 'Pure Joy — Hand in Hand Forever' },
    { src: 'assets/moment-2.jpg', caption: 'The Promise — Under the Floral Arch' },
    { src: 'assets/moment-3.jpg', caption: 'Golden Glow — Smiling Under the Lights' },
    { src: 'assets/moment-1.jpg', caption: 'Quiet Moments — Together Beneath the Canopy' },
  ],

  // 7. VENUE MAP PINS (Add or edit coordinates & popups for any venue)
  mapVenues: [
    {
      id: 'ghatsila',
      coords: [22.5858, 86.473],
      vectorPos: { x: 26, y: 52 },
      tooltip: 'Wedding · 22 Feb · Ghatsila',
      name: 'JN Palace, Ghatsila',
      address: 'JN Palace, Ghatsila, East Singhbhum',
      events: ['Wedding: Mon, 22 Feb 2027 | 7:00 PM'],
      directionsUrl: 'https://maps.google.com/?q=JN+Palace,+Ghatsila',
      mapViewUrl: 'https://www.openstreetmap.org/?mlat=22.5858&mlon=86.4730#map=14/22.5858/86.4730',
    },
    {
      id: 'kolkata',
      coords: [22.5784, 88.4586],
      vectorPos: { x: 74, y: 50 },
      tooltip: 'Reception · 24 Feb · Kolkata',
      name: 'Pride Plaza Hotel, Kolkata',
      address: 'Terminus Building, Action Area I, New Town, Kolkata 700156',
      events: ['Reception (Boubhat): Wed, 24 Feb 2027 | 7:00 PM'],
      directionsUrl: 'https://maps.google.com/?q=Pride+Plaza+Hotel,+Kolkata',
      mapViewUrl: 'https://www.openstreetmap.org/?mlat=22.5784&mlon=88.4586#map=14/22.5784/88.4586',
    },
  ],
};
