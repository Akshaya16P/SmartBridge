require("dotenv").config();
const mongoose = require("mongoose");
const Book = require("../models/Book");
const User = require("../models/User");

const books = [
  { title: "The Silent Orchard", author: "Maya Ellison", genre: "Fiction", language: "English", price: 12.99, stock: 25, publishedYear: 2021, coverImage: "" },
  { title: "Threads of Tomorrow", author: "R. K. Bhatt", genre: "Science Fiction", language: "English", price: 15.5, stock: 18, publishedYear: 2022, coverImage: "" },
  { title: "The Last Lighthouse", author: "Carmen Vale", genre: "Mystery", language: "English", price: 11.25, stock: 30, publishedYear: 2019, coverImage: "" },
  { title: "Whispers in Telugu", author: "P. Lakshmi", genre: "Poetry", language: "Telugu", price: 8.0, stock: 40, publishedYear: 2020, coverImage: "" },
  { title: "Code & Clarity", author: "Devon Marsh", genre: "Non-Fiction", language: "English", price: 22.0, stock: 12, publishedYear: 2023, coverImage: "" },
  { title: "The Merchant's Ledger", author: "Ana Ferreira", genre: "Historical", language: "English", price: 14.75, stock: 20, publishedYear: 2018, coverImage: "" },
  { title: "Monsoon Diaries", author: "Anika Rao", genre: "Fiction", language: "Hindi", price: 9.99, stock: 35, publishedYear: 2022, coverImage: "" },
  { title: "Quiet Algorithms", author: "Devon Marsh", genre: "Technology", language: "English", price: 27.5, stock: 10, publishedYear: 2024, coverImage: "" },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Seeding...");

  await Book.deleteMany({});
  await Book.insertMany(books);

  const adminEmail = "admin@bookstore.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: "admin1234",
      role: "admin",
    });
    console.log(`Admin created: ${adminEmail} / admin1234`);
  }

  console.log(`Seeded ${books.length} books.`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
