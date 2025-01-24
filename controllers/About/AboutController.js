const pool = require("../../sql/connection");
const { handleSQLError } = require("../../sql/error");

const About = (req, res) => {
  const { officer_id } = req.body;

  if (!officer_id) {
    return res.status(400).json({ error: "Officer ID is required" });
  }

  pool.query(
    "SELECT * FROM department_details WHERE Officer_Id = ?",
    [officer_id],
    (err, results) => {
      if (err) return handleSQLError(res, err);
      if (!results.length)
        return res
          .status(404)
          .send(`User with user_name "${officer_id}" does not exist.`);

      return res.status(201).json({
        ...results[0],
      });
    }
  );
};

module.exports = { About };
