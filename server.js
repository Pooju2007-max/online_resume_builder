const express = require("express");
const mysql = require("mysql2");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    ssl: {
        minVersion: "TLSv1.2"
    }
});
db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err.message);
        return;
    }

    console.log("MySQL database connected successfully!");
});

// Save resume
app.post("/api/resumes", (req, res) => {

    const { full_name, email, phone, resume_data } = req.body;

    const sql = `
        INSERT INTO resumes
        (full_name, email, phone, resume_data)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [full_name, email, phone, JSON.stringify(resume_data)],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.json({
                message: "Resume saved successfully!",
                id: result.insertId
            });

        }
    );

});

// Get all resumes
app.get("/api/resumes", (req, res) => {

    db.query("SELECT * FROM resumes ORDER BY id DESC", (err, results) => {

        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.json(results);

    });

});

// Get resume by ID
app.get("/api/resumes/:id", (req, res) => {

    db.query(
        "SELECT * FROM resumes WHERE id = ?",
        [req.params.id],
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Resume not found"
                });
            }

            results[0].resume_data =
                JSON.parse(results[0].resume_data);

            res.json(results[0]);

        }
    );

});

// Update existing resume
app.put("/api/resumes/:id", (req, res) => {

    const { full_name, email, phone, resume_data } = req.body;

    const sql = `
        UPDATE resumes
        SET full_name = ?,
            email = ?,
            phone = ?,
            resume_data = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            full_name,
            email,
            phone,
            JSON.stringify(resume_data),
            req.params.id
        ],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Resume not found"
                });
            }

            res.json({
                message: "Resume updated successfully!"
            });

        }
    );

});


// Delete resume
app.delete("/api/resumes/:id", (req, res) => {

    db.query(
        "DELETE FROM resumes WHERE id = ?",
        [req.params.id],
        (err) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.json({
                message: "Resume deleted successfully!"
            });

        }
    );

});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});