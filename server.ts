import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Supabase if credentials are provided
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
let supabase: any = null;
if (supabaseUrl && supabaseKey && !supabaseUrl.includes("YOUR_SUPABASE")) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log("Supabase client initialized successfully.");
  } catch (err) {
    console.warn("Failed to initialize Supabase client, using in-memory store:", err);
  }
}

// Initialize Stripe if key is provided
const stripeKey = process.env.STRIPE_SECRET_KEY;
let stripe: Stripe | null = null;
if (stripeKey && !stripeKey.includes("YOUR_STRIPE")) {
  try {
    stripe = new Stripe(stripeKey);
    console.log("Stripe client initialized successfully.");
  } catch (err) {
    console.warn("Failed to initialize Stripe client, using secure mock payments:", err);
  }
}

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Initial seed products for robust instant out-of-the-box experience
let productsData = [
  {
    id: "prod-1",
    name: "Nexus Pro Wireless Headphones",
    description: "Immersive active noise-canceling headphones with 40-hour battery life and spatial audio calibration.",
    price: 299.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    stock: 24,
    rating: 4.8,
    reviewsCount: 142,
    sku: "NX-HP-001",
    featured: true
  },
  {
    id: "prod-2",
    name: "Apex Ultra 4K Gaming Monitor",
    description: "27-inch 165Hz IPS display with 1ms response time, HDR600, and ultra-slim bezels.",
    price: 499.00,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
    stock: 8,
    rating: 4.9,
    reviewsCount: 89,
    sku: "NX-MON-002",
    featured: true
  },
  {
    id: "prod-3",
    name: "Minimalist Ergonomic Leather Chair",
    description: "Handcrafted top-grain leather executive chair designed for supreme comfort and lumbar support.",
    price: 389.50,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1580481077494-e3299ac25e94?w=800&auto=format&fit=crop&q=80",
    stock: 4,
    rating: 4.7,
    reviewsCount: 56,
    sku: "NX-CHR-003",
    featured: true
  },
  {
    id: "prod-4",
    name: "Quantum Mechanical Keyboard",
    description: "Hot-swappable tactile mechanical keyboard with custom RGB backlighting and aircraft-grade aluminum chassis.",
    price: 159.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
    stock: 35,
    rating: 4.9,
    reviewsCount: 210,
    sku: "NX-KB-004",
    featured: false
  },
  {
    id: "prod-5",
    name: "Nomad Waterproof Duffel Bag",
    description: "Durable 45L weather-resistant travel duffel designed for urban commuters and outdoor adventurers.",
    price: 129.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    stock: 15,
    rating: 4.6,
    reviewsCount: 78,
    sku: "NX-BAG-005",
    featured: false
  },
  {
    id: "prod-6",
    name: "Titanium Smart Fitness Watch",
    description: "Advanced biometric tracking, ECG monitoring, built-in GPS, and 7-day battery life.",
    price: 349.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
    stock: 19,
    rating: 4.8,
    reviewsCount: 165,
    sku: "NX-WAT-006",
    featured: true
  },
  {
    id: "prod-7",
    name: "Aero Carbon Fiber Water Bottle",
    description: "Double-wall vacuum insulated bottle keeping beverages cold for 24 hours or hot for 12 hours.",
    price: 45.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80",
    stock: 50,
    rating: 4.9,
    reviewsCount: 304,
    sku: "NX-BOT-007",
    featured: false
  },
  {
    id: "prod-8",
    name: "Architectural Ceramic Coffee Mug",
    description: "Matte-glazed artisanal ceramic mug with ergonomic grip and wooden coaster lid.",
    price: 28.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80",
    stock: 2,
    rating: 4.5,
    reviewsCount: 92,
    sku: "NX-MUG-008",
    featured: false
  },
  {
    id: "prod-9",
    name: "Neural Soundbar Pro",
    description: "Dolby Atmos 7.1.4 wireless soundbar with crystal-clear vocal enhancement and deep cinematic bass.",
    price: 649.00,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80",
    stock: 14,
    rating: 4.9,
    reviewsCount: 118,
    sku: "NX-SND-009",
    featured: true
  },
  {
    id: "prod-10",
    name: "Stellar UltraWide Curved Display",
    description: "38-inch 144Hz curved ultra-wide monitor for immersive coding, creative production, and gaming.",
    price: 899.00,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&auto=format&fit=crop&q=80",
    stock: 6,
    rating: 4.9,
    reviewsCount: 74,
    sku: "NX-MON-010",
    featured: false
  },
  {
    id: "prod-11",
    name: "Merino Wool Tech Hoodie",
    description: "Ultra-soft temperature-regulating merino wool hoodie engineered for all-weather comfort and sleek style.",
    price: 145.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
    stock: 22,
    rating: 4.7,
    reviewsCount: 88,
    sku: "NX-APP-011",
    featured: false
  },
  {
    id: "prod-12",
    name: "Lumina Ambient Desk Lamp",
    description: "Smart wireless charging desk lamp with adjustable color temperature, touch controls, and circadian rhythm mode.",
    price: 119.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1534349762230-10cad6d63574?w=800&auto=format&fit=crop&q=80",
    stock: 30,
    rating: 4.8,
    reviewsCount: 132,
    sku: "NX-LMP-012",
    featured: false
  },
  {
    id: "prod-13",
    name: "Velocity Carbon Running Shoes",
    description: "Lightweight marathon racing shoes featuring responsive carbon fiber plates and high-rebound cushioning foam.",
    price: 220.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
    stock: 18,
    rating: 4.9,
    reviewsCount: 245,
    sku: "NX-RUN-013",
    featured: true
  },
  {
    id: "prod-14",
    name: "Cyberpunk Mechanical Keycap Set",
    description: "Double-shot PBT keycaps with striking neon aesthetic accents and ergonomic cherry profile.",
    price: 69.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&auto=format&fit=crop&q=80",
    stock: 40,
    rating: 4.7,
    reviewsCount: 156,
    sku: "NX-CAP-014",
    featured: false
  },
  // Electronics (10 added)
  {
    id: "prod-15",
    name: "Nexus Smart Projector 4K",
    description: "Ultra-bright 4K home theater projector with automated autofocus, HDR10+, and built-in streaming apps.",
    price: 799.00,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=800&auto=format&fit=crop&q=80",
    stock: 12,
    rating: 4.9,
    reviewsCount: 84,
    sku: "NX-PRJ-015",
    featured: true
  },
  {
    id: "prod-16",
    name: "Spatial Audio Wireless Earbuds",
    description: "Active noise-canceling earbuds with custom dynamic drivers, transparency mode, and IPX5 water resistance.",
    price: 179.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80",
    stock: 28,
    rating: 4.8,
    reviewsCount: 195,
    sku: "NX-EAR-016",
    featured: false
  },
  {
    id: "prod-17",
    name: "Dual-Port GaN Fast Charger 140W",
    description: "Ultra-compact high-power USB-C GaN charger capable of rapidly powering laptops, tablets, and smartphones simultaneously.",
    price: 89.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80",
    stock: 45,
    rating: 4.9,
    reviewsCount: 230,
    sku: "NX-CHG-017",
    featured: false
  },
  {
    id: "prod-18",
    name: "RGB Magnetic Cooling Pad",
    description: "High-airflow laptop cooling pad with customizable RGB lighting and adjustable ergonomic viewing angles.",
    price: 54.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80",
    stock: 20,
    rating: 4.6,
    reviewsCount: 64,
    sku: "NX-COL-018",
    featured: false
  },
  {
    id: "prod-19",
    name: "Pro Creator Drawing Tablet 16\"",
    description: "Fully laminated 4K pen display with 8,192 levels of pressure sensitivity and natural paper-like texture.",
    price: 649.00,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80",
    stock: 9,
    rating: 4.9,
    reviewsCount: 112,
    sku: "NX-TAB-019",
    featured: true
  },
  {
    id: "prod-20",
    name: "Solar Powered Power Bank 26800mAh",
    description: "Rugged outdoor portable charger with monocrystalline solar panels, dual fast-output USB ports, and LED flashlight.",
    price: 79.00,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1609592424104-97d413a4a46a?w=800&auto=format&fit=crop&q=80",
    stock: 35,
    rating: 4.7,
    reviewsCount: 140,
    sku: "NX-PWR-020",
    featured: false
  },
  {
    id: "prod-21",
    name: "Smart Home Wi-Fi Mesh Router Hub",
    description: "Tri-band Wi-Fi 6E mesh system providing seamless high-speed coverage across up to 6,000 square feet.",
    price: 329.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=80",
    stock: 14,
    rating: 4.8,
    reviewsCount: 98,
    sku: "NX-MSH-021",
    featured: false
  },
  {
    id: "prod-22",
    name: "HD Privacy Webcam 60FPS",
    description: "1080p crystal-clear streaming webcam with auto-light correction, dual noise-canceling mics, and physical privacy shutter.",
    price: 99.00,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
    stock: 22,
    rating: 4.7,
    reviewsCount: 167,
    sku: "NX-CAM-022",
    featured: false
  },
  {
    id: "prod-23",
    name: "Pocket Handheld Retro Game Console",
    description: "Open-source portable gaming handheld supporting 30+ classic emulators with a vibrant 3.5-inch IPS display.",
    price: 89.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80",
    stock: 40,
    rating: 4.9,
    reviewsCount: 310,
    sku: "NX-RET-023",
    featured: true
  },
  {
    id: "prod-24",
    name: "USB-C Multi-Port Docking Station",
    description: "12-in-1 aluminium hub featuring dual HDMI 4K outputs, 100W Power Delivery, Ethernet, and high-speed card readers.",
    price: 129.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=800&auto=format&fit=crop&q=80",
    stock: 25,
    rating: 4.8,
    reviewsCount: 180,
    sku: "NX-DOC-024",
    featured: false
  },

  // Home & Living (10 added)
  {
    id: "prod-25",
    name: "Minimalist Ceramic Pour-Over Dripper",
    description: "Artisanal handcrafted ceramic coffee dripper engineered for optimal extraction and clean flavor profiles.",
    price: 36.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80",
    stock: 30,
    rating: 4.9,
    reviewsCount: 145,
    sku: "NX-HOM-025",
    featured: false
  },
  {
    id: "prod-26",
    name: "Nordic Glass Terrarium Planter",
    description: "Geometric brass-framed glass terrarium ideal for indoor succulents, air plants, and moss gardens.",
    price: 48.50,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&auto=format&fit=crop&q=80",
    stock: 18,
    rating: 4.7,
    reviewsCount: 76,
    sku: "NX-HOM-026",
    featured: false
  },
  {
    id: "prod-27",
    name: "Organic Bamboo Weighted Blanket",
    description: "Breathable 15lb weighted blanket crafted from sustainable bamboo silk for deep relaxation and better sleep.",
    price: 139.99,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=80",
    stock: 12,
    rating: 4.9,
    reviewsCount: 215,
    sku: "NX-HOM-027",
    featured: true
  },
  {
    id: "prod-28",
    name: "Ultrasonic Essential Oil Diffuser",
    description: "Whisper-quiet wood-grain aroma diffuser with ambient LED nightlight and automatic shut-off safety feature.",
    price: 42.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80",
    stock: 25,
    rating: 4.8,
    reviewsCount: 134,
    sku: "NX-HOM-028",
    featured: false
  },
  {
    id: "prod-29",
    name: "Solid Oak Floating Wall Shelves",
    description: "Set of 3 heavy-duty solid oak shelves with concealed steel brackets for modern living room or office decor.",
    price: 85.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&auto=format&fit=crop&q=80",
    stock: 16,
    rating: 4.7,
    reviewsCount: 88,
    sku: "NX-HOM-029",
    featured: false
  },
  {
    id: "prod-30",
    name: "Brass Geometric Wall Clock",
    description: "Silent sweep quartz movement wall clock featuring minimalist brushed brass arms and clean aesthetic dial.",
    price: 65.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&auto=format&fit=crop&q=80",
    stock: 20,
    rating: 4.6,
    reviewsCount: 52,
    sku: "NX-HOM-030",
    featured: false
  },
  {
    id: "prod-31",
    name: "Linen Duvet Cover Set",
    description: "Pre-washed 100% French linen duvet cover with coconut shell button closures and pillow shams.",
    price: 189.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80",
    stock: 15,
    rating: 4.9,
    reviewsCount: 160,
    sku: "NX-HOM-031",
    featured: false
  },
  {
    id: "prod-32",
    name: "Hand-Woven Jute Area Rug",
    description: "Natural organic jute fiber textured area rug bringing earthy warmth and durability to any room.",
    price: 155.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=800&auto=format&fit=crop&q=80",
    stock: 8,
    rating: 4.8,
    reviewsCount: 71,
    sku: "NX-HOM-032",
    featured: false
  },
  {
    id: "prod-33",
    name: "Smart Temperature Control Tea Kettle",
    description: "Precision electric gooseneck kettle with variable temperature presets, hold mode, and built-in stopwatch.",
    price: 149.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80",
    stock: 22,
    rating: 4.9,
    reviewsCount: 198,
    sku: "NX-HOM-033",
    featured: true
  },
  {
    id: "prod-34",
    name: "Acoustic Wood Slat Wall Panel",
    description: "Sound-absorbing decorative acoustic wall panel made from sustainable timber and recycled acoustic felt.",
    price: 110.00,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80",
    stock: 10,
    rating: 4.8,
    reviewsCount: 65,
    sku: "NX-HOM-034",
    featured: false
  },

  // Fitness (10 added)
  {
    id: "prod-35",
    name: "Adjustable Dumbbell Set 52.5lbs",
    description: "Space-saving adjustable dumbbell replacing 15 sets of weights with a simple dial adjustment mechanism.",
    price: 349.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80",
    stock: 10,
    rating: 4.9,
    reviewsCount: 340,
    sku: "NX-FIT-035",
    featured: true
  },
  {
    id: "prod-36",
    name: "High-Density Yoga Mat Pro",
    description: "Extra-thick non-slip eco-friendly TPE yoga mat with alignment lines and superior joint cushioning.",
    price: 55.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&auto=format&fit=crop&q=80",
    stock: 35,
    rating: 4.8,
    reviewsCount: 220,
    sku: "NX-FIT-036",
    featured: false
  },
  {
    id: "prod-37",
    name: "Heavy-Duty Resistance Training Bands",
    description: "Set of 5 stacked latex resistance tubes with door anchor, ankle straps, and exercise guide.",
    price: 39.99,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1598289431512-b97b09177c40?w=800&auto=format&fit=crop&q=80",
    stock: 45,
    rating: 4.7,
    reviewsCount: 185,
    sku: "NX-FIT-037",
    featured: false
  },
  {
    id: "prod-38",
    name: "Ergonomic Foam Roller for Recovery",
    description: "Textured high-density foam roller designed for deep tissue massage, myofascial release, and muscle recovery.",
    price: 32.50,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
    stock: 28,
    rating: 4.9,
    reviewsCount: 160,
    sku: "NX-FIT-038",
    featured: false
  },
  {
    id: "prod-39",
    name: "Smart Bluetooth Skipping Rope",
    description: "Digital jump rope with ball-bearing rotation, LCD calorie counter, and companion app connectivity.",
    price: 49.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80",
    stock: 20,
    rating: 4.6,
    reviewsCount: 94,
    sku: "NX-FIT-039",
    featured: false
  },
  {
    id: "prod-40",
    name: "Non-Slip Core Slider Discs",
    description: "Dual-sided gliding discs providing intense low-impact core workouts on carpet and hardwood floors.",
    price: 24.99,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
    stock: 50,
    rating: 4.8,
    reviewsCount: 115,
    sku: "NX-FIT-040",
    featured: false
  },
  {
    id: "prod-41",
    name: "Weighted Boxing Speed Bag",
    description: "Genuine leather hanging speed bag engineered for lightning-fast rebound, hand-eye coordination, and endurance.",
    price: 65.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&auto=format&fit=crop&q=80",
    stock: 14,
    rating: 4.7,
    reviewsCount: 82,
    sku: "NX-FIT-041",
    featured: false
  },
  {
    id: "prod-42",
    name: "Premium Leather Lifting Belt",
    description: "4-inch tapered genuine leather weightlifting belt providing uncompromising lower back and abdominal support.",
    price: 79.99,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&auto=format&fit=crop&q=80",
    stock: 18,
    rating: 4.9,
    reviewsCount: 138,
    sku: "NX-FIT-042",
    featured: false
  },
  {
    id: "prod-43",
    name: "Multi-Grip Pull-Up Bar for Doorway",
    description: "Sturdy steel doorway pull-up bar with foam comfort grips supporting multiple hand positions for upper body training.",
    price: 45.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80",
    stock: 22,
    rating: 4.8,
    reviewsCount: 205,
    sku: "NX-FIT-043",
    featured: false
  },
  {
    id: "prod-44",
    name: "Portable Massage Gun Pro",
    description: "Percussive therapy massage gun with 6 speed attachments and quiet brushless motor for fast muscle recovery.",
    price: 159.00,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&auto=format&fit=crop&q=80",
    stock: 16,
    rating: 4.9,
    reviewsCount: 275,
    sku: "NX-FIT-044",
    featured: true
  },

  // Apparel (10 added)
  {
    id: "prod-45",
    name: "Waterproof Alpine Shell Jacket",
    description: "Technical 3-layer waterproof breathable shell jacket designed for extreme weather protection and mountain ascents.",
    price: 249.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?w=800&auto=format&fit=crop&q=80",
    stock: 15,
    rating: 4.9,
    reviewsCount: 184,
    sku: "NX-APP-045",
    featured: true
  },
  {
    id: "prod-46",
    name: "Premium Organic Cotton Crewneck Tee",
    description: "Ultra-soft heavyweight combed organic cotton t-shirt with tailored modern fit and reinforced stitching.",
    price: 38.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80",
    stock: 50,
    rating: 4.8,
    reviewsCount: 310,
    sku: "NX-APP-046",
    featured: false
  },
  {
    id: "prod-47",
    name: "Merino Wool Performance Socks",
    description: "Naturally moisture-wicking and odor-resistant merino wool socks for hiking, running, and daily wear.",
    price: 22.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=800&auto=format&fit=crop&q=80",
    stock: 60,
    rating: 4.9,
    reviewsCount: 245,
    sku: "NX-APP-047",
    featured: false
  },
  {
    id: "prod-48",
    name: "Lightweight Packable Windbreaker",
    description: "Ultra-lightweight wind-resistant jacket that packs neatly into its own interior pocket for on-the-go travel.",
    price: 89.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80",
    stock: 25,
    rating: 4.7,
    reviewsCount: 95,
    sku: "NX-APP-048",
    featured: false
  },
  {
    id: "prod-49",
    name: "Classic Raw Selvedge Denim Jeans",
    description: "14oz Japanese selvedge denim jeans tailored with classic straight leg and clean vintage indigo wash.",
    price: 175.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1542272604-787c96355353?w=800&auto=format&fit=crop&q=80",
    stock: 14,
    rating: 4.8,
    reviewsCount: 168,
    sku: "NX-APP-049",
    featured: false
  },
  {
    id: "prod-50",
    name: "Breathable Athletic Training Shorts",
    description: "Four-way stretch gym shorts featuring zipped security pockets and moisture-wicking inner liner.",
    price: 54.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&auto=format&fit=crop&q=80",
    stock: 30,
    rating: 4.8,
    reviewsCount: 142,
    sku: "NX-APP-050",
    featured: false
  },
  {
    id: "prod-51",
    name: "Fleece-Lined Winter Beanie",
    description: "Cozy ribbed knit beanie lined with ultra-soft fleece to keep you warm through freezing winter days.",
    price: 28.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=800&auto=format&fit=crop&q=80",
    stock: 40,
    rating: 4.7,
    reviewsCount: 112,
    sku: "NX-APP-051",
    featured: false
  },
  {
    id: "prod-52",
    name: "Italian Leather Minimalist Wallet",
    description: "Slim RFID-blocking cardholder wallet crafted from premium vegetable-tanned Italian full-grain leather.",
    price: 65.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
    stock: 35,
    rating: 4.9,
    reviewsCount: 220,
    sku: "NX-APP-052",
    featured: false
  },
  {
    id: "prod-53",
    name: "Anti-Blister Running Socks 3-Pack",
    description: "Ergonomic seamless running socks with targeted cushioning and friction-reducing heel tabs.",
    price: 34.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=800&auto=format&fit=crop&q=80",
    stock: 45,
    rating: 4.8,
    reviewsCount: 154,
    sku: "NX-APP-053",
    featured: false
  },
  {
    id: "prod-54",
    name: "Structured Wool Baseball Cap",
    description: "Premium wool-blend unstructured baseball cap with adjustable leather strap and custom antique brass clasp.",
    price: 40.00,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&auto=format&fit=crop&q=80",
    stock: 25,
    rating: 4.7,
    reviewsCount: 98,
    sku: "NX-APP-054",
    featured: false
  }
];

let ordersData: any[] = [
  {
    id: "ORD-9482",
    customerName: "Alex Mercer",
    customerEmail: "alex.mercer@example.com",
    shippingAddress: {
      street: "742 Evergreen Terrace",
      city: "Springfield",
      state: "OR",
      zip: "97477",
      country: "United States"
    },
    items: [
      { productId: "prod-1", name: "Nexus Pro Wireless Headphones", price: 299.99, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80" }
    ],
    totalAmount: 299.99,
    status: "Processing",
    paymentStatus: "Paid",
    paymentMethod: "Credit Card (Stripe)",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: "ORD-9481",
    customerName: "Sarah Connor",
    customerEmail: "sarah@cyberdyne.net",
    shippingAddress: {
      street: "101 Cyberdyne Way",
      city: "Los Angeles",
      state: "CA",
      zip: "90001",
      country: "United States"
    },
    items: [
      { productId: "prod-6", name: "Titanium Smart Fitness Watch", price: 349.00, quantity: 1, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80" },
      { productId: "prod-7", name: "Aero Carbon Fiber Water Bottle", price: 45.00, quantity: 2, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80" }
    ],
    totalAmount: 439.00,
    status: "Shipped",
    paymentStatus: "Paid",
    paymentMethod: "Apple Pay",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

// API Routes
app.get("/api/products", async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from("products").select("*");
      if (!error && data && data.length > 0) {
        return res.json(data);
      }
    }
    res.json(productsData);
  } catch (err) {
    res.json(productsData);
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const newProduct = {
      id: `prod-${Date.now()}`,
      ...req.body,
      rating: req.body.rating || 5.0,
      reviewsCount: req.body.reviewsCount || 0
    };
    if (supabase) {
      await supabase.from("products").insert([newProduct]);
    }
    productsData.unshift(newProduct);
    res.status(201).json(newProduct);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    if (supabase) {
      await supabase.from("products").update(updates).eq("id", id);
    }
    productsData = productsData.map(p => p.id === id ? { ...p, ...updates } : p);
    const updated = productsData.find(p => p.id === id);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase) {
      await supabase.from("products").delete().eq("id", id);
    }
    productsData = productsData.filter(p => p.id !== id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Orders & Real-time Inventory Management
app.get("/api/orders", async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from("orders").select("*");
      if (!error && data && data.length > 0) {
        return res.json(data);
      }
    }
    res.json(ordersData);
  } catch (err) {
    res.json(ordersData);
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const { customerName, customerEmail, shippingAddress, items, totalAmount, paymentMethod } = req.body;
    
    // Real-time inventory check and deduction
    for (const item of items) {
      const product = productsData.find(p => p.id === item.productId);
      if (!product) {
        return res.status(400).json({ error: `Product not found: ${item.name}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}. Available: ${product.stock}` });
      }
      product.stock -= item.quantity;
      if (supabase) {
        await supabase.from("products").update({ stock: product.stock }).eq("id", product.id);
      }
    }

    const newOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName,
      customerEmail,
      shippingAddress,
      items,
      totalAmount,
      status: "Processing",
      paymentStatus: "Paid",
      paymentMethod: paymentMethod || "Credit Card",
      createdAt: new Date().toISOString()
    };

    if (supabase) {
      await supabase.from("orders").insert([newOrder]);
    }
    ordersData.unshift(newOrder);
    res.status(201).json(newOrder);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/orders/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (supabase) {
      await supabase.from("orders").update({ status }).eq("id", id);
    }
    ordersData = ordersData.map(o => o.id === id ? { ...o, status } : o);
    const updated = ordersData.find(o => o.id === id);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Secure Payment Processing (Stripe / Mock Intent)
app.post("/api/payments/create-intent", async (req, res) => {
  try {
    const { amount, currency = "usd" } = req.body;
    if (stripe) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency,
        automatic_payment_methods: { enabled: true }
      });
      return res.json({ clientSecret: paymentIntent.client_secret });
    }
    // Secure simulated fallback if Stripe key is not configured
    res.json({ clientSecret: `mock_secret_${Math.random().toString(36).substring(2)}` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Analytics Route for Admin Dashboard
app.get("/api/analytics", async (req, res) => {
  try {
    const totalRevenue = ordersData.reduce((acc, order) => acc + order.totalAmount, 0);
    const totalOrders = ordersData.length;
    const totalProducts = productsData.length;
    const lowStockCount = productsData.filter(p => p.stock < 5).length;

    // Generate sales by day for charts
    const salesByDayMap: Record<string, { revenue: number; orders: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      salesByDayMap[dateStr] = { revenue: 0, orders: 0 };
    }

    ordersData.forEach(order => {
      const dateStr = order.createdAt.split('T')[0];
      if (salesByDayMap[dateStr]) {
        salesByDayMap[dateStr].revenue += order.totalAmount;
        salesByDayMap[dateStr].orders += 1;
      }
    });

    const salesByDay = Object.keys(salesByDayMap).map(date => ({
      date: date.slice(5), // MM-DD
      revenue: Math.round(salesByDayMap[date].revenue * 100) / 100,
      orders: salesByDayMap[date].orders
    }));

    // Category breakdown
    const categoryMap: Record<string, number> = {};
    productsData.forEach(p => {
      categoryMap[p.category] = (categoryMap[p.category] || 0) + p.stock;
    });

    const categoryBreakdown = Object.keys(categoryMap).map(name => ({
      name,
      value: categoryMap[name]
    }));

    res.json({
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      totalProducts,
      lowStockCount,
      salesByDay,
      categoryBreakdown
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Gemini AI Shopping Assistant Route
app.post("/api/ai/recommend", async (req, res) => {
  try {
    const { prompt } = req.body;
    const model = ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are NexusAI, an expert e-commerce shopping assistant. 
Available products in our catalog: ${JSON.stringify(productsData)}
Customer query: "${prompt}"

Provide helpful, specific product recommendations from our catalog, highlighting why they match the user's needs in a friendly, professional tone. Keep recommendations concise.`
    });

    const response = await model;
    res.json({ recommendation: response.text });
  } catch (err: any) {
    res.json({ recommendation: "Hello! I am your NexusAI shopping assistant. How can I help you discover the perfect product today?" });
  }
});

// Vite middleware setup & server start
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NexusStore server running on http://localhost:${PORT}`);
  });
}

startServer();
