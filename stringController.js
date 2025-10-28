const StringModel = require("./stringModel");
exports.postStr = async (req, res) => {
  const obj = req.body || {};
  const str = obj.string;

  if (typeof str !== "string") {
    return res.status(422).json({ status: "fail", message: "Invalid input" });
  }
  if (str.trim() === "") {
    return res
      .status(400)
      .json({ status: "failed", message: "missing Value or Bad Request" });
  }
  const existingStr = await StringModel.findOne({ string: str });
  if (existingStr) {
    return res.status(409).json({
      status: "failed",
      message: "string Already Exist",
    });
  }
  const resStr = await StringModel.create({ string: str });
  return res.status(201).json({ status: "success", data: { string: resStr } });
};

exports.getStr = async (req, res) => {
  const params = { ...req.query };
  let strings = await StringModel.find();

  if (params["string"]) {
    strings = strings.filter((item) => item.string === params["string"]);
  }
  if (strings.length === 0) {
    return res.status(404).json({
      status: "failed",
      message: "no string found with that value check for another",
    });
  }
  if (params["is_palindrome"]) {
    if (typeof params["is_palindrome"] != Boolean) {
      return res.status(409).json({
        status: "failed",
        message: "invalid dataType entered",
      });
    }
    strings = strings.filter(
      (el) => el.isPalindrome == params["is_palindrome"]
    );
  }

  if (strings.length === 0) {
    return res.status(404).json({
      status: "failed",
      message: "no string found with that value check for another",
    });
  }
  if (params["contains_character"]) {
    strings = strings.filter((item) =>
      item.string.includes(params["contains_character"])
    );
    if (strings.length === 0) {
      return res.status(422).json({
        status: "failed",
        message: "no string contains that character check for another",
      });
    }
  }

  if (params["minLength"]) {
    const minLength = parseInt(params["minLength"]);
    strings = strings.filter((item) => item.string.length >= minLength);
    if (strings.length === 0) {
      return res.status(422).json({
        status: "failed",
        message: "There are no string with that minLength try another",
      });
    }
  }

  return res.status(200).json({
    status: "success",
    data: strings,
  });
};
exports.deleteStr = async (req, res, next) => {
  console.log(req.params);
  if (req.params.string) {
    const str = req.params.string;
    await StringModel.findOneAndDelete({ string: str });

    const strings = await StringModel.find();
    return res.status(200).json({
      status: "success",
      data: strings,
    });
  }
  await StringModel.deleteMany();
  return res
    .status(204)
    .json({ status: "success", message: "All strings deleted successfully" });
};

// Helper functions for natural language processing
const isPalindrome = (str) => {
  const cleanStr = str.toLowerCase().replace(/[^a-z0-9]/g, "");
  return cleanStr === cleanStr.split("").reverse().join("");
};

const countWords = (str) => str.trim().split(/\s+/).length;

exports.filterByNaturalLanguage = async (req, res) => {
  try {
    // Get the natural language query from request
    const query = req.query.q || "";
    console.log(query);
    if (!query) {
      return res.status(400).json({
        status: "failed",
        message: "Query parameter 'q' is required",
      });
    }

    // Get all strings from database
    let strings = await StringModel.find();
    const queryLower = query.toLowerCase();

    // Process palindrome-related queries
    if (
      queryLower.includes("palindrome") ||
      queryLower.includes("palindromic")
    ) {
      strings = strings.filter((item) => isPalindrome(item.string));
    }

    // Process length-based queries
    const lengthMatch = queryLower.match(
      /(longer|shorter|more|less)\s+than\s+(\d+)/i
    );
    if (lengthMatch) {
      const compareType = lengthMatch[1].toLowerCase();
      const length = parseInt(lengthMatch[2]);

      if (compareType === "longer" || compareType === "more") {
        strings = strings.filter((item) => item.string.length > length);
      } else {
        strings = strings.filter((item) => item.string.length < length);
      }
    }

    // Process word count queries
    if (queryLower.includes("single word")) {
      strings = strings.filter((item) => countWords(item.string) === 1);
    } else if (queryLower.includes("multiple words")) {
      strings = strings.filter((item) => countWords(item.string) > 1);
    }

    // Handle case when no strings match the criteria
    if (strings.length === 0) {
      return res.status(404).json({
        status: "failed",
        message: "No strings match your criteria",
      });
    }

    // Return the filtered results
    return res.status(200).json({
      status: "success",
      query: query,
      data: strings,
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: "An error occurred while processing your request",
    });
  }
};
