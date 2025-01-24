const handleSQLError = (res, err) => {
  console.error("SQL error:", err.message);
  return res.status(500).json({ error: "Database operation failed" });
};

module.exports = { handleSQLError };
