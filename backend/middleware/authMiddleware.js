const jwt = require("jsonwebtoken");

const verifyHR = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "hr" || !decoded.companyId) {
      return res.status(403).json({
        message: "Only authenticated HR accounts can perform this action.",
      });
    }

    req.hr = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

const verifyEmployee = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "employee" || !decoded.companyId) {
      return res.status(403).json({
        message: "Only authenticated employees can perform this action.",
      });
    }

    req.employee = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

module.exports = { verifyHR, verifyEmployee };