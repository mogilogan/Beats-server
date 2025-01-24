const pool = require("../../sql/connection");
const { handleSQLError } = require("../../sql/error");

const Check = (req, res, next) => {

  pool.query(
    "SELECT * FROM defaultbeatassign ORDER by beat",
    (err, results) => {
      if (err) return handleSQLError(res, err);
      if (!results.length)
        return res
          .status(404)
          .send(`User with user_name  does not exist.`);

      return res.status(201).json(
        results
      );
    }
  );
};


const remove = (req, res, next) => {
  const {officer_id,beat,time} = req.body;
  if (!officer_id || !beat || !time) {
    return res.status(400).json({ error: "Officer ID, beat, and time are required" });
  }

  pool.getConnection((connectionError, connection) => {
    if (connectionError) return handleSQLError(res, connectionError);

    connection.beginTransaction((transactionError) => {
      if (transactionError) {
        connection.release();
        return handleSQLError(res, transactionError);
      }

      connection.query(
        "UPDATE defaultbeatassign SET officer_id = NULL, Officer_name = NULL WHERE beat = ? AND officer_id = ? AND time = ?",
        [beat, officer_id, time],
        (firstError) => {
          if (firstError) {
            return connection.rollback(() => {
              connection.release();
              handleSQLError(res, firstError);
            });
          }

          connection.query(
            "UPDATE department_details SET Availability = 'yes' WHERE Officer_Id = ?",
            [officer_id],
            (secondError, results) => {
              if (secondError) {
                return connection.rollback(() => {
                  connection.release();
                  handleSQLError(res, secondError);
                });
              }

              connection.commit((commitError) => {
                connection.release();
                if (commitError) return handleSQLError(res, commitError);
                return res.status(201).json(results);
              });
            }
          );
        }
      );
    });
  });
};


const update = (req, res, next) => {

  const {officer_id,beat,officer_name,time} = req.body;
  if (!officer_id || !beat || !officer_name || !time) {
    return res.status(400).json({ error: "Officer ID, officer name, beat, and time are required" });
  }

  pool.getConnection((connectionError, connection) => {
    if (connectionError) return handleSQLError(res, connectionError);

    connection.beginTransaction((transactionError) => {
      if (transactionError) {
        connection.release();
        return handleSQLError(res, transactionError);
      }

      connection.query(
        "UPDATE defaultbeatassign SET officer_id = ?, Officer_name = ? WHERE beat = ? AND time = ?",
        [officer_id, officer_name, beat, time],
        (firstError) => {
          if (firstError) {
            return connection.rollback(() => {
              connection.release();
              handleSQLError(res, firstError);
            });
          }

          connection.query(
            "UPDATE department_details SET Availability = 'no' WHERE Officer_Id = ?",
            [officer_id],
            (secondError, results) => {
              if (secondError) {
                return connection.rollback(() => {
                  connection.release();
                  handleSQLError(res, secondError);
                });
              }

              connection.commit((commitError) => {
                connection.release();
                if (commitError) return handleSQLError(res, commitError);
                return res.status(201).json(results);
              });
            }
          );
        }
      );
    });
  });
};


const available= (req, res, next) => {

  pool.query(
    "SELECT * FROM department_details WHERE Availability = 'yes'",
    (err, results) => {
      if (err) return handleSQLError(res, err);
      if (!results.length)
        return res
          .status(404)
          .send(`User with user_name does not exist.`);

      return res.status(201).json(
        results
      );
    }
  );
};


const assigned= (req, res, next) => {

  const {officer_id} = req.body;
  if (!officer_id) {
    return res.status(400).json({ error: "Officer ID is required" });
  }

  pool.query(
    "SELECT * FROM defaultbeatassign WHERE officer_id = ?",
    [officer_id],
    (err, results) => {
      if (err) return handleSQLError(res, err);

      return res.status(201).json(
        results
      );
    }
  );
};



module.exports = {assigned, Check,remove,available,update };
