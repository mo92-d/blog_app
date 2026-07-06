const express = require("express");
const mysql = require("mysql2");
const app = express();
const port = 3000;

app.use(express.json())
const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    port: 3306,
    database: "blog_app"
})

connection.connect((error) => {
    if (error) {
        console.log(`Error Connection Database ${error.message}`);
        return;
    }
    console.log(`Connected to MySQL Database`);
})

app.get("/:id", (req, res) => {
    // const {id} = req.params; 
    // connection.query(`SELECT * FROM users WHERE id= ${id}`, (error, result) => {
    //     if (error) {
    //         return res.status(500).json({ message: "Error Fetching Users", error: error.message })
    //     }
    //     return res.status(200).json({ message: "Users Fetched Successfully", users: result })
    // });
    const { id } = req.params;
    connection.execute(`SELECT * FROM users WHERE id= ?`, [id], (error, result) => {
        if (error) {
            return res.status(500).json({ message: "Error Fetching Users", error: error.message })
        }
        return res.status(200).json({ message: "Users Fetched Successfully", users: result })
    });
})

app.post("/auth/signup", (req, res) => {
    const { first_name, last_name, email, password, DOB, gender, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Password Missmatch!!!!" })
    }
    // check user exist 
    const query = `SELECT * FROM users WHERE email = ?;`;
    connection.execute(query, [email], (error, results) => {
        if (error) {
            return res.status(500).json({ message: "Error Fetching Users", error: error.message })
        }
        if (results.length > 0) {
            return res.status(409).json({ message: "User Already Exists"})
        }
        const query = `INSERT INTO users(first_name, last_name, email, password, DOB, gender) VALUES(?,?,?,?,?,?)`
        connection.execute(query, [first_name,last_name,email, password, DOB, gender], (error, results) => {
            if (error) {
                return res.status(500).json({ message: "Error Creating User", error: error.message })
            }
            return res.status(200).json({ message: "User Created Successfully", users: results })
        });
    })
})


app.post("/auth/login", (req, res) => {
    const {email, password } = req.body;

    // check user exist 
    const query = `SELECT * FROM users WHERE email = ? AND password = ?`;
    connection.execute(query, [email,password], (error, results) => {
        if (error) {
            return res.status(500).json({ message: "Error Fetching Users", error: error.message })
        }
        if (results.length===0) {
            return res.status(409).json({ message: "Invalid Email Or Password"})
        }
            return res.status(200).json({ message: "User Logged In Successfully", users: results })
    })
})

app.listen(port, () => {
    console.log(`SERVER IS RUNNING ON PORT :::: ${port} 🚀`);
}) 