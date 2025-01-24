const pool = require("../../sql/connection");
const { handleSQLError } = require("../../sql/error");

const fetch = (req, res, next) => {

  pool.query(
    "SELECT * FROM report",
    (err, results) => {
      if (err) return handleSQLError(res, err);
      if (!results.length)
        return res.status(404).json({ error: "No reports exist" });

      return res.status(201).json({
         results,
      });
    }
  );
};


const add = (req, res, next) => {
const {time,date,officer_id,beat} = req.body;
if (!time || !date || !officer_id || !beat) {
  return res.status(400).json({ error: "Time, date, officer ID, and beat are required" });
}
  pool.query(
    "SELECT time FROM report WHERE beat = ? AND slot = ? AND date = ?",
    [beat, time, date],
    (err, results) => {
      if (err) return handleSQLError(res, err);

      //create new report
      if (!results.length){
        pool.query(
          "INSERT INTO report (slot, beat, date, officer_id, time) VALUES (?, ?, ?, ?, ?)",
          [time, beat, date, officer_id, 60],
          (err, results1) => {
            if (err) {
              return handleSQLError(res, err);
            }
            return res.status(201).json(
              results1
            );
          }
        );
      }
  
    else {
      const updatedTime = results[0].time+60;
            
      // update seconds if called
      pool.query(
        "UPDATE report SET time = ? WHERE beat = ? AND slot = ? AND date = ?",
        [updatedTime, beat, time, date],
        (err, results2) => {
          if (err) return handleSQLError(res, err);
          
          return res.status(201).json(results[0]);
        }
      );  
      
    }
      
    }
  );
};

module.exports = { fetch,add };
