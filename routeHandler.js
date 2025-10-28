const express = require("express");
const router = express.Router();
const stringController = require("./stringController");

router
  .route("/")
  .post(stringController.postStr)
  .get(stringController.getStr)
  .delete(stringController.deleteStr);

// Add new route for natural language filtering
router
  .route("/filter-by-natural-language")
  .get(stringController.filterByNaturalLanguage);

module.exports = router;
