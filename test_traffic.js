const logHit = async (path, userAgent, ip) => {
  try {
    const res = await fetch("http://localhost:5000/api/v1/traffic/hit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": userAgent,
        "X-Forwarded-For": ip
      },
      body: JSON.stringify({
        path,
        referrer: "http://google.com"
      })
    });
    const data = await res.json();
    console.log(`Logged ${path} for IP ${ip} (${userAgent}):`, data.success ? "Success" : "Failed");
  } catch (err) {
    console.error(`Failed to log hit for ${path}:`, err);
  }
};

const runTests = async () => {
  // Mock Indian traffic (Desktop)
  await logHit("/", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "103.92.42.0");
  await logHit("/product/silk-shirt", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "103.92.42.0");

  // Mock Indian traffic (Mobile - Bangalore IP)
  await logHit("/checkout", "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15", "103.92.42.5");

  // Mock UK traffic (Tablet)
  await logHit("/shop", "Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15", "81.2.69.142");

  // Mock US traffic (Mobile)
  await logHit("/", "Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36", "8.8.8.8");

  // Wait 1 second
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Get stats
  // For Admin auth, we don't have token in headers, but wait - the stats endpoint requires Admin.
  // Let's see if we can log in as admin or bypass auth in the script.
  // Actually, we can fetch the MongoDB documents directly or query via the admin login first.
  // Connect directly to Mongo and query stats to verify fields
  try {
    const mongoose = await import("mongoose");
    const dotenv = await import("dotenv");
    dotenv.config();

    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/aura_fashion");
    const { Traffic } = await import("./src/modules/traffic/models/Traffic.js");
    
    const docs = await Traffic.find({}).sort({ createdAt: -1 }).limit(10);
    console.log("Latest logged Traffic records from MongoDB:");
    console.log(JSON.stringify(docs, null, 2));

    await mongoose.disconnect();
  } catch (err) {
    console.error("Failed to connect and query MongoDB directly:", err);
  }
};

runTests();
