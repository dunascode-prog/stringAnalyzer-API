const mongoose = require("mongoose");
const crypt = require("crypto");
const { workerData } = require("worker_threads");

const stringSchema = new mongoose.Schema({
  string: {
    type: String,
    required: [true, "String is required"],
  },
  length: {
    type: Number,
    default: function () {
      return this.string.length;
    },
    required: [true, "Length is required"],
  },
  hash: {
    type: String,
    default: function () {
      return crypt.createHash("sha256").update(this.string).digest("hex");
    },
    required: [true, "an Hash has to be included"],
  },
  isPalindrome: {
    type: Boolean,
    default: function () {
      const string = this.string;
      // 1. Normalize the string: remove non-alphanumeric chars and lowercase it
      const clean = string.replace(/[^A-Za-z0-9]/g, "").toLowerCase();

      // 2. Use two-pointer technique (O(n/2) time, O(1) extra space)
      let left = 0,
        right = clean.length - 1;

      while (left < right) {
        if (clean[left] !== clean[right]) return false;
        left++;
        right--;
      }
      return true;
    },
    required: [true, "isPalindrome is required"],
  },
  charFrequency: {
    type: Map,
    default: function () {
      const freq = {};
      const string = this.string;
      // Normalize: convert to lowercase and remove non-letters
      const clean = string.toLowerCase().replace(/[^a-z]/g, "");

      for (const char of clean) {
        freq[char] = (freq[char] || 0) + 1;
      }
      return freq;
    },
    required: [true, "Character frequency is required"],
  },
  uniqueCharacters: {
    type: [String],
    default: function () {
      const string = this.string;
      // Normalize: convert to lowercase and remove non-letters
      const clean = string.toLowerCase().replace(/[^a-z]/g, "");
      const uniqueChars = new Set(clean);
      return Array.from(uniqueChars);
    },
    required: [true, "Unique characters are required"],
  },
  wordCount: {
    type: Number,
    default: function countWords() {
      const string = this.string;
      // Remove leading/trailing spaces and split by one or more whitespace characters
      const words = string.trim().split(/\s+/);
      // Handle empty string case
      return string.trim() === "" ? 0 : words.length;
    },
    required: [true, "Word count is required"],
  },
});

const StringModel = mongoose.model("StringModel", stringSchema);
module.exports = StringModel;
