/**
 * ============================================================================
 *  GASTINEAU TAROT — SITE & BOOKING CONFIGURATION
 *  Edit this single file to customize your friend's name, bio, prices,
 *  Sacred Grounds seasonal schedule, phone hours, and optional email webhook.
 * ============================================================================
 */

export const SITE_CONFIG = {
  // 1. Reader & Brand Identity (replace placeholders with her real details)
  brandName: "Gastineau Tarot",
  readerName: "Your Friend's Name", // e.g., "Elena" or "Maeve"
  tagline: "Grounded, intuitive tarot in the heart of Juneau, Alaska",
  heroQuote: "Alaska is known for its energy, and this reader thrives in its environment.",
  locationShort: "Juneau, Alaska",
  timezoneLabel: "Alaska Time (AKST/AKDT)",
  timezoneIANA: "America/Juneau",

  // 2. Contact Information (placeholders — update before going live)
  contactEmail: "hello@gastineautarot.example",
  contactPhone: "(907) 555-0194",
  instagramHandle: "@gastineautarot",

  // 3. Optional Booking Webhook (connect Formspree, Make, or Zapier URL to receive email/SMS alerts)
  bookingWebhookUrl: "",

  // 4. Active Season Notice shown on the Sacred Grounds cards ("winter" | "summer")
  currentSeason: "winter",

  // 5. Reading Formats & Sacred Grounds Locations
  formats: {
    "sacred-willoughby": {
      id: "sacred-willoughby",
      group: "in-person",
      shortTitle: "Sacred Grounds — Willoughby",
      title: "Live at Sacred Grounds (Willoughby Ave)",
      badge: "Year-Round · Near the Capitol",
      seasonNote: "Active now for locals & legislative session",
      address: "320 W Willoughby Ave, Andrew Hope Building, Juneau, AK 99801",
      hoursSummary: "Mon–Fri · 8:00 AM – 2:30 PM AK",
      description:
        "Meet over a warm cup in the Andrew Hope Building, just a short walk from the Alaska State Capitol. Cozy, grounded, and welcoming.",
      meetingInstructions:
        "Grab your favorite coffee or tea at the Sacred Grounds counter (320 W Willoughby Ave) and look for the spruce-green velvet cloth and brass card box at a corner table.",
      // 0 = Sun, 1 = Mon ... 6 = Sat
      availableDays: [1, 2, 3, 4, 5],
      slots: ["08:00", "09:00", "10:00", "11:00", "12:15", "13:15", "14:00"],
    },
    "sacred-franklin": {
      id: "sacred-franklin",
      group: "in-person",
      shortTitle: "Sacred Grounds — Franklin St",
      title: "Live at Sacred Grounds (Franklin St)",
      badge: "Summer Season · By the Docks",
      seasonNote: "Seasonal (May–Sept) · Steps from cruise ships",
      address: "219 S Franklin St, Aan Hít, Juneau, AK 99801",
      hoursSummary: "Wed–Sun · 10:30 AM – 5:00 PM AK",
      description:
        "Our summer downtown gathering spot right along South Franklin Street—easy to reach on foot from the cruise ship docks and downtown Juneau.",
      meetingInstructions:
        "Meet at Sacred Grounds Aan Hít (219 S Franklin St). Order a drink if you like and look for the reading table inside.",
      availableDays: [0, 3, 4, 5, 6],
      slots: ["10:30", "11:30", "12:30", "13:30", "14:30", "15:30", "16:30"],
    },
    phone: {
      id: "phone",
      group: "phone",
      shortTitle: "Phone Reading",
      title: "Private Phone Reading",
      badge: "Anywhere · 7 Days a Week",
      seasonNote: "Available year-round in Alaska Time",
      address: "Direct Phone Call (Reader calls you at your scheduled time)",
      hoursSummary: "Daily · 9:00 AM – 7:30 PM AK",
      description:
        "Uninterrupted, confidential reading by phone—ideal for quiet evenings during legislative session, tight cruise schedules, or calling from anywhere beyond Juneau.",
      meetingInstructions:
        "Find a quiet spot with a warm mug. Your reader will call the phone number you provide right at your appointment time, and can text a photo of your spread afterward.",
      availableDays: [0, 1, 2, 3, 4, 5, 6],
      slots: ["09:00", "10:30", "12:00", "13:30", "15:00", "17:00", "18:30", "19:30"],
    },
  },

  // 6. Three Editable Reading Tiers (update prices & durations freely)
  tiers: [
    {
      id: "quick-pull",
      name: "The Quick Pull",
      durationMinutes: 20,
      price: 45,
      priceNote: "Sample price · editable",
      featured: false,
      bestFor: "Cruise stops, Capitol breaks & focused questions",
      summary:
        "A crisp, clarifying 3-to-5 card draw when you need grounded perspective on a single decision, conversation, or next step.",
      includes: [
        "Focused 3–5 card spread on one clear question",
        "Available at Sacred Grounds or by phone",
        "Photo of your spread sent upon request",
      ],
    },
    {
      id: "full-alaskan",
      name: "The Full Alaskan Spread",
      durationMinutes: 45,
      price: 85,
      priceNote: "Sample price · editable",
      featured: true,
      bestFor: "Crossroads, relationships, work & life clarity",
      summary:
        "An unhurried, deeply intuitive reading that explores what is shifting beneath the surface, where your energy is strongest, and what lies ahead.",
      includes: [
        "Custom 8–10 card spread tailored to your season",
        "Time for follow-up questions & clarifying draws",
        "Sacred Grounds coffeehouse table or private phone call",
      ],
    },
    {
      id: "seasonal-forecast",
      name: "Seasonal & Session Forecast",
      durationMinutes: 60,
      price: 115,
      priceNote: "Sample price · editable",
      featured: false,
      bestFor: "Legislative sessions, solstices & big chapters",
      summary:
        "A comprehensive look across the months ahead—crafted for lawmakers and staff entering session, locals marking a solstice, or anyone navigating a major transition.",
      includes: [
        "Full multi-month or session-arc tarot mapping",
        "Key turning points, boundaries & opportunities",
        "Optional written summary of cards drawn",
      ],
    },
  ],

  // 7. Interactive Mini-Deck ("Pull a Card from the Alaskan Deck")
  alaskanDeck: [
    {
      id: "raven",
      numeral: "I",
      name: "The Raven",
      traditional: "The Magician",
      element: "Air · Tongass Canopy",
      keywords: ["Resourcefulness", "Clever Timing", "Voice"],
      message:
        "Every tool you need is already within wing's reach. Like a Juneau raven watching the harbor before swooping down, trust your timing and speak with clear intention.",
      prompt: "I drew The Raven (The Magician) — where is my voice or timing most powerful right now?",
    },
    {
      id: "glacier",
      numeral: "II",
      name: "The Glacier",
      traditional: "The High Priestess",
      element: "Water · Mendenhall Ice",
      keywords: ["Deep Knowing", "Stillness", "Hidden Currents"],
      message:
        "What looks quiet on the surface is carving valleys underneath. Resist the pressure to rush an answer today; listen to what steadies you when the room goes silent.",
      prompt: "I drew The Glacier (The High Priestess) — what quiet truth am I ready to listen to?",
    },
    {
      id: "spruce",
      numeral: "III",
      name: "The Sitka Spruce",
      traditional: "The Empress",
      element: "Earth · Old-Growth Rainforest",
      keywords: ["Grounded Growth", "Shelter", "Abundance"],
      message:
        "Rooted in wet moss and coastal wind, the spruce grows tall without forcing the season. Nourish the part of your life that feels steady and generous.",
      prompt: "I drew The Sitka Spruce (The Empress) — what in my life is ready to take deeper root?",
    },
    {
      id: "tide",
      numeral: "X",
      name: "The Gastineau Tide",
      traditional: "Wheel of Fortune",
      element: "Water · Inside Passage",
      keywords: ["Turning Cycles", "Movement", "Opening"],
      message:
        "In Southeast Alaska, twenty-foot tides remake the shoreline twice a day. A stuck season is beginning to turn—meet the incoming water rather than clinging to low tide.",
      prompt: "I drew The Gastineau Tide (Wheel of Fortune) — how do I navigate the shift heading my way?",
    },
    {
      id: "mountain",
      numeral: "VIII",
      name: "Mount Roberts",
      traditional: "Strength",
      element: "Fire · Granite Ridge",
      keywords: ["Calm Endurance", "Integrity", "Warm Courage"],
      message:
        "True strength rarely shouts. Like granite above the treeline, hold your boundaries with quiet warmth—you have more endurance for this stretch than you think.",
      prompt: "I drew Mount Roberts (Strength) — how can I stay grounded and steady through this chapter?",
    },
    {
      id: "aurora",
      numeral: "XVII",
      name: "The Aurora",
      traditional: "The Star",
      element: "Light · Midnight Sky",
      keywords: ["Renewal", "Clear Direction", "Hope"],
      message:
        "The northern lights only show themselves when the sky grows dark enough to notice. After a tiring stretch, a clear ribbon of direction is opening overhead.",
      prompt: "I drew The Aurora (The Star) — what new direction is opening for me right now?",
    },
  ],
};
