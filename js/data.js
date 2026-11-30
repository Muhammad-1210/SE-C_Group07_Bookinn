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
      price: 24500,
      image: "../images/hotel-serena.jpg",
      amenities: ["Wi-Fi", "Pool", "Parking", "Breakfast"],
      description:
        "An iconic five-star retreat overlooking the Margalla Hills, featuring landscaped courtyards, fine dining, heated pools, and bespoke hospitality."
    },
{
      id: "pc-murree",
      name: "Pearl Continental Murree",
      fullName: "Pearl Continental Murree",
      city: "Murree",
      address: "Kashmir Point Ridge, Murree",
      rating: 4.6,
      price: 18500,
      image: "../images/hotel-pc-murree.png",
      amenities: ["Wi-Fi", "Parking", "Breakfast"],
      description:
        "Perched amidst towering pine forests with private valley balconies, fireside lounges, and warm mountain hospitality year-round."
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
    "pc-murree"
  ]
};
