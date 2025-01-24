const jwt = require("jsonwebtoken");
const pool = require("../sql/connection");
const { handleSQLError } = require("../sql/error");

const userLogin = (req, res) => {
  const { officer_id, password } = req.body;

  if (!officer_id || !password) {
    return res.status(400).json({ error: "Officer ID and password are required" });
  }

  pool.query(
    "SELECT * FROM login WHERE Officer_Id = ?",
    [officer_id],
    (err, results) => {
      if (err) return handleSQLError(res, err);
      if (!results.length)
        return res.status(404).json({ error: "User does not exist" });

      const hash = results[0].Pass;
      const userData = { ...results[0] };
      if (hash === password) {
        const token = jwt.sign(
          {
            userId: results[0].Officer_Id,
            userData,
          },
          process.env.JWT_SECRET,
          { expiresIn: process.env.JWT_EXPIRES_IN || "5h" }
        );

        return res.status(201).json({
          result: token,
          userData,
        });
      }

      return res.status(400).json({ error: "Invalid password" });
    }
  );
};

module.exports = { userLogin };
