// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");
// const cors = require("cors");
// const JWT_SECRET = process.env.JWT_SECRET || "travelx_secret_key_2026";
// const express=require("express");
// const bodyParser=require("body-parser");
// const sqlite3=require("sqlite3").verbose();
// const path=require("path");

// const app = express();

// app.use(cors({
//   origin: [
//     "http://127.0.0.1:5500",
//     "http://localhost:5500"
//   ]
// }));

// app.use(bodyParser.json());

// app.use(express.static(
//   path.join(__dirname,"../frontend")
// ));

// const db=new sqlite3.Database("./database.db");
// db.run("CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,email TEXT,password TEXT)");
// db.run("CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY,email TEXT,destination TEXT,date TEXT)");

// app.post("/api/signup", async (req,res)=>{

//  const {name,email,password}=req.body;

//  if(!name || !email || !password){
//   return res.status(400).json({
//    success:false,
//    message:"All fields required"
//   });
//  }

//  db.get(
//   "SELECT * FROM users WHERE email=?",
//   [email],
//   async (err,user)=>{

//    if(user){
//     return res.status(400).json({
//      success:false,
//      message:"Email already registered"
//     });
//    }

//    const hashedPassword =
//      await bcrypt.hash(password,10);

//    db.run(
//     "INSERT INTO users VALUES(null,?,?,?)",
//     [name,email,hashedPassword],
//     err=>{

//      if(err){
//       return res.status(500).json({
//        success:false,
//        message:"Signup failed"
//       });
//      }

//      res.json({
//       success:true,
//       message:"Account created successfully"
//      });

//     }
//    );

//   }
//  );

// });

// app.post("/api/login",(req,res)=>{

//  const {email,password}=req.body;

//  db.get(
//   "SELECT * FROM users WHERE email=?",
//   [email],
//   async (err,user)=>{

//    if(!user){
//     return res.status(401).json({
//      success:false,
//      message:"Invalid credentials"
//     });
//    }

//    const match =
//      await bcrypt.compare(
//        password,
//        user.password
//      );

//    if(!match){
//     return res.status(401).json({
//       success:false,
//       message:"Invalid credentials"
//     });
//    }

//    const token = jwt.sign(
//     {
//       id:user.id,
//       email:user.email
//     },
//     JWT_SECRET,
//     {
//       expiresIn:"7d"
//     }
//    );

//    res.json({
//      success:true,
//      token,
//      user:{
//       id:user.id,
//       name:user.name,
//       email:user.email
//      }
//    });

//   }
//  );

// });

// // ADD HERE
// function authenticateToken(req,res,next){

//  const authHeader = req.headers["authorization"];

//  if(!authHeader){
//   return res.status(401).json({
//    success:false,
//    message:"Token required"
//   });
//  }

//  const token = authHeader.split(" ")[1];

//  jwt.verify(token, JWT_SECRET, (err,user)=>{

//    if(err){
//      return res.status(403).json({
//        success:false,
//        message:"Invalid token"
//      });
//    }

//    req.user = user;
//    next();

//  });

// }



// app.post("/api/book", authenticateToken, (req,res)=>{

//  const {destination,date} = req.body;

//  const email = req.user.email;

//  db.run(
//    "INSERT INTO bookings VALUES(null,?,?,?)",
//    [email,destination,date],
//    (err)=>{

//      if(err){
//        return res.status(500).json({
//          success:false,
//          message:"Booking failed"
//        });
//      }

//      res.json({
//        success:true,
//        message:"Booking successful"
//      });

//    }
//  );

// });
// app.get("/api/my-bookings", authenticateToken, (req,res)=>{

//   const email = req.user.email;

//   db.all(
//     "SELECT * FROM bookings WHERE email=? ORDER BY id DESC",
//     [email],
//     (err,rows)=>{

//       if(err){
//         return res.status(500).json({
//           success:false,
//           message:"Failed to load bookings"
//         });
//       }

//       res.json({
//         success:true,
//         bookings:rows
//       });

//     }
//   );

// });

// app.get("/",(req,res)=>{
//  res.sendFile(path.join(__dirname,"../frontend/TravelX.html"));
// });

// app.listen(5000,()=>console.log("TravelX running at http://localhost:5000"));
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const JWT_SECRET = process.env.JWT_SECRET || "travelx_secret_key_2026";

const app = express();

// Middleware
app.use(cors()); // allows all origins
app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, "../frontend")));

// Database
const db = new sqlite3.Database("./database.db", (err) => {
    if (err) {
        console.log("Database connection failed:", err.message);
    } else {
        console.log("Connected to SQLite database");
    }
});

// Tables
db.run(`
    CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY,
        name TEXT,
        email TEXT,
        password TEXT
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS bookings(
        id INTEGER PRIMARY KEY,
        email TEXT,
        destination TEXT,
        date TEXT
    )
`);

// Signup
app.post("/api/signup", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields required"
        });
    }

    db.get(
        "SELECT * FROM users WHERE email=?",
        [email],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            if (user) {
                return res.status(400).json({
                    success: false,
                    message: "Email already registered"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            db.run(
                "INSERT INTO users VALUES(null,?,?,?)",
                [name, email, hashedPassword],
                (err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: "Signup failed"
                        });
                    }

                    res.json({
                        success: true,
                        message: "Account created successfully"
                    });
                }
            );
        }
    );
});

// Login
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    db.get(
        "SELECT * FROM users WHERE email=?",
        [email],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials"
                });
            }

            const match = await bcrypt.compare(password, user.password);

            if (!match) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email
                },
                JWT_SECRET,
                { expiresIn: "7d" }
            );

            res.json({
                success: true,
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        }
    );
});

// Auth Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Token required"
        });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: "Invalid token"
            });
        }

        req.user = user;
        next();
    });
}

// Booking
app.post("/api/book", authenticateToken, (req, res) => {
    const { destination, date } = req.body;
    const email = req.user.email;

    db.run(
        "INSERT INTO bookings VALUES(null,?,?,?)",
        [email, destination, date],
        (err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Booking failed"
                });
            }

            res.json({
                success: true,
                message: "Booking successful"
            });
        }
    );
});

// My bookings
app.get("/api/my-bookings", authenticateToken, (req, res) => {
    const email = req.user.email;

    db.all(
        "SELECT * FROM bookings WHERE email=? ORDER BY id DESC",
        [email],
        (err, rows) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to load bookings"
                });
            }

            res.json({
                success: true,
                bookings: rows
            });
        }
    );
});

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/TravelX.html"));
});

// Render Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`TravelX running on port ${PORT}`);
});