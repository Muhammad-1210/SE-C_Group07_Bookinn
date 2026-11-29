/**
 * BookInn — Shared Hotel & Destination Dataset
 * Images use "../images/" so paths resolve correctly from pages/*.html
 */
window.BOOKINN_DATA = {
  hotels: [
    {
      id: "serena-islamabad",
      name: "Serena Hotel",
      fullName: "Serena Hotel Islamabad",
      city: "Islamabad",
      address: "Khayaban-e-Suhrawardy, G-5/1, Islamabad",
      rating: 4.8,
      price: 45000,
      image: "../images/hotel-serena.jpg",
      amenities: ["Wi-Fi", "Pool", "Parking", "Breakfast"],
      description:
        "An iconic five-star retreat overlooking the Margalla Hills, featuring landscaped courtyards, fine dining, heated pools, and bespoke hospitality."
    },
    {
      id: "crown-plaza-islamabad",
      name: "Crown Plaza",
      fullName: "Crown Plaza Islamabad",
      city: "Islamabad",
      address: "Jinnah Avenue, Blue Area, Islamabad",
      rating: 4.5,
      price: 22000,
      image: "../images/hotel-crown - Copy.jpg",
      amenities: ["Wi-Fi", "Parking", "Breakfast"],
      description:
        "Refined executive suites in the heart of Islamabad with panoramic city views, modern wellness facilities, and complimentary artisan breakfast."
    },
    {
      id: "the-108-hotel-islamabad",
      name: "The 108 Hotel",
      fullName: "The 108 Hotel Islamabad",
      city: "Islamabad",
      address: "F-6 Markaz, Super Market, Islamabad",
      rating: 4.3,
      price: 18500,
      image: "../images/hotel-108.jpg",
      amenities: ["Wi-Fi", "Parking"],
      description:
        "A contemporary boutique hotel offering serene minimalist rooms, curated local art, and effortless access to Islamabad's cafés and trails."
    },
    {
      id: "continental-murree",
      name: "Continental Murree",
      fullName: "Continental Murree",
      city: "Murree",
      address: "Kashmir Point Ridge, Murree",
      rating: 4.6,
      price: 35000,
      image: "../images/hotel-continental.jpg",
      amenities: ["Wi-Fi", "Parking", "Breakfast"],
      description:
        "Perched amidst towering pine forests with private valley balconies, fireside lounges, and warm mountain hospitality year-round."
    },
    {
      id: "serena-hunza",
      name: "Hunza Serena Inn",
      fullName: "Hunza Serena Inn",
      city: "Hunza",
      address: "Karimabad Terrace, Hunza Valley",
      rating: 4.9,
      price: 48000,
      image: "../images/hunza-valley.jpg",
      amenities: ["Wi-Fi", "Parking", "Breakfast"],
      description:
        "Stone-built luxury terraces gazing directly at Rakaposhi and Ultar Sar, offering organic orchards and tranquil mountain suites."
    },
    {
      id: "shangrila-skardu",
      name: "Shangrila Lake Resort",
      fullName: "Shangrila Lake Resort Skardu",
      city: "Skardu",
      address: "Lower Kachura Lake, Skardu",
      rating: 4.7,
      price: 38000,
      image: "../images/skardu-lake.jpg",
      amenities: ["Wi-Fi", "Pool", "Parking", "Breakfast"],
      description:
        "Lakeside chalets framed by turquoise alpine waters and dramatic Karakoram peaks, crafted for unforgettable northern escapes."
    }
  ],

  destinations: [
    {
      id: "islamabad",
      name: "Islamabad",
      tagline: "Explore the capital city.",
      image: "../images/islamabad-faisal.jpg"
    },
    {
      id: "murree",
      name: "Murree",
      tagline: "Enjoy beautiful mountain view.",
      image: "../images/murree-mountains.jpg"
    },
    {
      id: "hunza",
      name: "Hunza",
      tagline: "Discover breathtaking scenery.",
      image: "../images/hunza-valley.jpg"
    },
    {
      id: "skardu",
      name: "Skardu",
      tagline: "Explore lakes and landscapes.",
      image: "../images/skardu-lake.jpg"
    }
  ],

  // Seed wishlist to match Screen 3 (Wishlist Desktop) on first visit
  defaultWishlistIds: [
    "serena-islamabad",
    "crown-plaza-islamabad",
    "continental-murree"
  ]
};
