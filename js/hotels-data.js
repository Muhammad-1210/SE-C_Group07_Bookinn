/* ==========================================================================
   BookInn - Data Store (Hotels, Rooms, and Guest Reviews)
   All content rendered dynamically via JavaScript from these arrays.
   ========================================================================== */

window.BOOKINN_MEERAB_DATA = {
  hotels: [
    {
      id: "pc-murree",
      name: "Pearl Continental Murree",
      city: "Murree, Punjab",
      image: "../images/hotel-pc-murree.png",
      imageAlt: "Pearl Continental Murree hotel exterior surrounded by pine trees at dusk",
      baseRating: 4.8,
      baseReviewCount: 256,
      description:
        "Beautiful mountain views, comfortable rooms, restaurant and free Wi-Fi.",
      amenities: [
        {
          id: "wifi",
          label: "Wi-Fi",
          detail: "Complimentary high-speed fiber Wi-Fi across all rooms and lobby areas."
        },
        {
          id: "restaurant",
          label: "Restaurant",
          detail: "On-site fine dining restaurant serving Pakistani and continental cuisine."
        },
        {
          id: "parking",
          label: "Parking",
          detail: "Free secured valet and self-parking available 24/7 for hotel guests."
        },
        {
          id: "room-service",
          label: "Room Service",
          detail: "24-hour in-room dining, housekeeping, and express laundry service."
        }
      ],
      rooms: [
        {
          id: "deluxe-room",
          name: "Deluxe Room",
          maxGuests: 2,
          bedType: "King Bed",
          highlights: ["2 Guests", "King Bed", "Wi-Fi"],
          verticalDetails: ["Wi-Fi", "AC", "Mountain View"],
          pricePerNight: 18500,
          image: "../images/room-deluxe.png",
          imageAlt: "Deluxe Room with king-size bed and warm bedside lighting",
          description:
            "Cozy mountain-facing room featuring a plush king bed, climate control, flat-screen TV, and complimentary breakfast for two."
        },
        {
          id: "executive-suite",
          name: "Executive Suite",
          maxGuests: 3,
          bedType: "King Bed",
          highlights: ["3 Guests", "King Bed", "Mountain View"],
          verticalDetails: ["Wi-Fi", "Private Lounge", "Panoramic View"],
          pricePerNight: 27000,
          image: "../images/room-executive.png",
          imageAlt: "Executive Suite with king bed, lounge area, and mountain view windows",
          description:
            "Spacious suite with a dedicated living area, panoramic pine-valley balcony, espresso bar, and priority check-in."
        },
        {
          id: "family-room",
          name: "Family Room",
          maxGuests: 4,
          bedType: "2 Beds",
          highlights: ["4 Guests", "2 Beds", "Wi-Fi"],
          verticalDetails: ["Wi-Fi", "2 Queen Beds", "Extra Seating"],
          pricePerNight: 32000,
          image: "../images/room-family.png",
          imageAlt: "Family Room with two double beds and modern neutral decor",
          description:
            "Designed for families with two comfortable queen beds, generous wardrobe space, dining nook, and kids-friendly amenities."
        }
      ]
    },
    {
      id: "serena-islamabad",
      name: "Islamabad Serena Hotel",
      city: "Islamabad, Capital Territory",
      image: "../images/hotel-pc-murree.png",
      imageAlt: "Islamabad Serena Hotel building and landscaped courtyard",
      baseRating: 4.9,
      baseReviewCount: 312,
      description:
        "Heritage-inspired luxury near Margalla Hills with fine dining, spa, and tranquil courtyards.",
      amenities: [
        {
          id: "wifi",
          label: "Wi-Fi",
          detail: "High-speed wireless internet included in all suites and business lounges."
        },
        {
          id: "restaurant",
          label: "Restaurant",
          detail: "Multiple award-winning restaurants including Zamana and Al-Maghreb."
        },
        {
          id: "parking",
          label: "Parking",
          detail: "Gated underground guest parking with airport shuttle options."
        },
        {
          id: "room-service",
          label: "Room Service",
          detail: "Round-the-clock butler and room service with curated evening menus."
        }
      ],
      rooms: [
        {
          id: "serena-deluxe",
          name: "Deluxe Room",
          maxGuests: 2,
          bedType: "King Bed",
          highlights: ["2 Guests", "King Bed", "Wi-Fi"],
          verticalDetails: ["Wi-Fi", "AC", "Garden View"],
          pricePerNight: 24500,
          image: "../images/room-deluxe.png",
          imageAlt: "Serena Deluxe Room with king bed and warm traditional accents",
          description:
            "Elegantly furnished room overlooking manicured gardens with handcrafted woodwork and modern work desk."
        },
        {
          id: "serena-executive",
          name: "Executive Suite",
          maxGuests: 3,
          bedType: "King Bed",
          highlights: ["3 Guests", "King Bed", "Courtyard View"],
          verticalDetails: ["Wi-Fi", "Lounge Access", "Breakfast Included"],
          pricePerNight: 36000,
          image: "../images/room-executive.png",
          imageAlt: "Serena Executive Suite featuring separate sitting lounge",
          description:
            "Includes Executive Club Lounge access, private meeting space, and complimentary evening refreshments."
        },
        {
          id: "serena-family",
          name: "Family Room",
          maxGuests: 4,
          bedType: "2 Beds",
          highlights: ["4 Guests", "2 Beds", "Wi-Fi"],
          verticalDetails: ["Wi-Fi", "2 Queen Beds", "Pool Access"],
          pricePerNight: 42000,
          image: "../images/room-family.png",
          imageAlt: "Serena Family Room with two comfortable beds",
          description:
            "Interconnected family accommodation offering extra space, pool access, and complimentary breakfast."
        }
      ]
    }
  ],

  reviewsByHotel: {
    "pc-murree": [
      {
        id: "rev-1",
        author: "Sarah K.",
        initials: "SK",
        avatarColor: "#1e426d",
        date: "December 2025",
        rating: 5,
        comment:
          "Very beautiful location and comfortable rooms. Staff was helpful and the views were amazing.",
        helpfulCount: 14,
        isUserAdded: false
      },
      {
        id: "rev-2",
        author: "Ahmed R.",
        initials: "AR",
        avatarColor: "#2b6cb0",
        date: "November 2025",
        rating: 5,
        comment:
          "Good hotel and excellent service. The room was clean and spacious.",
        helpfulCount: 9,
        isUserAdded: false
      },
      {
        id: "rev-3",
        author: "Fatima A.",
        initials: "FA",
        avatarColor: "#3182ce",
        date: "October 2025",
        rating: 5,
        comment:
          "Great experience with family. Would definitely recommend this hotel.",
        helpfulCount: 11,
        isUserAdded: false
      }
    ],
    "serena-islamabad": [
      {
        id: "rev-4",
        author: "Bilal M.",
        initials: "BM",
        avatarColor: "#1e426d",
        date: "January 2026",
        rating: 5,
        comment:
          "Impeccable hospitality and peaceful gardens. Breakfast spread is one of the best in Islamabad.",
        helpfulCount: 18,
        isUserAdded: false
      },
      {
        id: "rev-5",
        author: "Zainab T.",
        initials: "ZT",
        avatarColor: "#2c5282",
        date: "December 2025",
        rating: 4,
        comment:
          "Very comfortable Deluxe Room and smooth check-in. Parking was effortless.",
        helpfulCount: 6,
        isUserAdded: false
      }
    ]
  },

  promoCodes: {
    BOOKINN10: { type: "percent", value: 10, label: "10% BookInn Loyalty Discount" },
    MURREE500: { type: "flat", value: 1500, label: "PKR 1,500 Mountain Escape Discount" }
  }
};
