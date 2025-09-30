import Medicine from "../models/Medicine.js";

// GET medicines (with optional filtering by disease_category)
export const getMedicines = async (req, res) => {
  try {
    const { disease_category } = req.query;  // take from query string
    
    let filter = {};
    if (disease_category && disease_category !== "") {
      filter.disease_category = disease_category;
    }

    const medicines = await Medicine.find(filter);
    res.status(200).json({ success: true, data: medicines });

  } catch (error) {
    console.error("Error fetching medicines:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
