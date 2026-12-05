const products = [
  {
    id: 1,
    name: "The Heritage Bifold",
    category: "Bifold",
    price: 4800,
    leather: "Full-Grain Chestnut Cowhide",
    slots: "8 Card Slots, 2 Cash Compartments",
    dimensions: "11.2 × 9.0 cm",
    description:
      "Hand-stitched with waxed linen thread, the Heritage Bifold develops a rich, personal patina over years of daily carry.",
    image:
      "https://images.unsplash.com/photo-1620109176813-e91290f6c795?auto=format&fit=crop&w=900&q=80",
    badge: "Bestseller"
  },
  {
    id: 2,
    name: "Artisan Saddle Wallet",
    category: "Bifold",
    price: 5500,
    leather: "Vegetable-Tanned Cognac Leather",
    slots: "6 Card Slots, Hidden Receipt Pocket",
    dimensions: "11.5 × 9.2 cm",
    description:
      "Cut from thick saddle-grade hides and burnished along every edge for a smooth, timeless finish.",
    image:
      "https://images.unsplash.com/photo-1531190260877-c8d11eb5afaf?auto=format&fit=crop&w=900&q=80",
    badge: "Handcrafted"
  },
  {
    id: 3,
    name: "Executive Slim Carry",
    category: "Slim",
    price: 4200,
    leather: "Supple Espresso Pull-Up Leather",
    slots: "5 Quick-Access Slots, Center Note Sleeve",
    dimensions: "10.2 × 7.6 cm",
    description:
      "Engineered to disappear in a tailored trouser or suit pocket while holding your daily essentials securely.",
    image:
      "https://images.unsplash.com/photo-1599066852653-42826a50b163?auto=format&fit=crop&w=900&q=80",
    badge: "Slim Fit"
  },
  {
    id: 4,
    name: "Midnight Obsidian Bifold",
    category: "Slim",
    price: 5200,
    leather: "Charcoal-Dyed Top-Grain Leather",
    slots: "6 RFID-Shielded Slots, Billfold",
    dimensions: "10.8 × 8.5 cm",
    description:
      "Deep matte black leather paired with subtle contrast stitching and built-in RFID protection.",
    image:
      "https://images.unsplash.com/photo-1629958513881-a086d21383cd?auto=format&fit=crop&w=900&q=80",
    badge: "RFID Safe"
  },
  {
    id: 5,
    name: "Nomad Travel Organizer",
    category: "Travel",
    price: 6400,
    leather: "Distressed Umber Buffalo Hide",
    slots: "10 Card Slots, Passport & Boarding Pass Sleeve",
    dimensions: "14.0 × 10.2 cm",
    description:
      "Built for long-haul journeys—keeps your passport, currency notes, and cards organized in one luxurious folio.",
    image:
      "https://images.unsplash.com/photo-1639256853919-950a673b1fbc?auto=format&fit=crop&w=900&q=80",
    badge: "Limited"
  }
];

module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.statusCode = 200;
  res.end(JSON.stringify({ products }));
};