const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const Book = require('./models/Book');
const Acquisition = require('./models/Acquisition');
const Collection = require('./models/Collection');
const User = require('./models/User');
require('dotenv').config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const sampleImages = [
  {
    name: 'architecture',
    url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'manuscripts',
    url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'philosophy',
    url: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=400'
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");

    // Clear old data (except admins)
    await Book.deleteMany({});
    await Acquisition.deleteMany({});
    await Collection.deleteMany({});
    await User.deleteMany({ role: { $ne: 'Admin' } });

    console.log("Cleared old database records. Uploading sample pictures to Cloudinary...");

    const uploadedUrls = [];
    for (const image of sampleImages) {
      console.log(`Uploading ${image.name} cover...`);
      const uploadResult = await cloudinary.uploader.upload(image.url, {
        folder: 'library-seeding'
      });
      uploadedUrls.push(uploadResult.secure_url);
    }

    console.log("Pictures uploaded successfully to Cloudinary! Seeding database entries...");

    // Seed Books
    const books = [
      {
        title: 'The Architecture of Silence',
        author: 'Elias Thorne',
        isbn: '978-3-16-148410-0',
        category: 'Architecture',
        totalCopies: 5,
        availableCopies: 5,
        imageUrl: uploadedUrls[0]
      },
      {
        title: 'Rare Illuminated Manuscripts',
        author: 'Dr. Helena Vane',
        isbn: '978-0-12-345678-9',
        category: 'Manuscripts',
        totalCopies: 2,
        availableCopies: 2,
        imageUrl: uploadedUrls[1]
      },
      {
        title: 'Microscopy and Natural Philosophy',
        author: 'Marcus Sol',
        isbn: '978-1-84356-028-9',
        category: 'Philosophy',
        totalCopies: 3,
        availableCopies: 3,
        imageUrl: uploadedUrls[2]
      }
    ];
    await Book.insertMany(books);

    // Seed Acquisitions
    const acquisitions = [
      {
        accession: 'ACQ-2026-0001',
        title: 'Echoes of Antiquity',
        author: 'Professor Clara Bow',
        imageUrl: uploadedUrls[1]
      },
      {
        accession: 'ACQ-2026-0002',
        title: 'Modernist Voids',
        author: 'Arch. Liam Vance',
        imageUrl: uploadedUrls[0]
      }
    ];
    await Acquisition.insertMany(acquisitions);

    // Seed Collections
    const collections = [
      {
        title: 'Modernist Architecture',
        volumes: '1,847',
        description: 'Monographs, building plans, and theoretical essays on 20th century structural modernism.'
      },
      {
        title: 'Rare Manuscripts',
        volumes: '632',
        description: 'Vellum bound scrolls, hand illuminated scripts, and maps from 13th to 16th century.'
      },
      {
        title: 'Natural Philosophy',
        volumes: '2,103',
        description: 'First editions of early botanical prints, astronomical journals, and scientific papers.'
      }
    ];
    await Collection.insertMany(collections);

    // Seed Member Users
    const members = [
      {
        name: 'Eleanor Vance',
        email: 'eleanor@codex.org',
        password: 'password123', // unhashed for demo/dummy or just mock
        role: 'Member',
        isApproved: true
      },
      {
        name: 'Sora Tanaka',
        email: 'sora@codex.org',
        password: 'password123',
        role: 'Member',
        isApproved: true
      },
      {
        name: 'Julian Croft',
        email: 'julian@codex.org',
        password: 'password123',
        role: 'Member',
        isApproved: false // Pending approval
      }
    ];
    await User.insertMany(members);

    console.log("SUCCESS: Database fully seeded with Cloudinary image references!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();
