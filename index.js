// const cookieParser = require('cookie-parser');
// const express = require('express');

// const bcrypt = require('bcrypt');
// const app = express();
// app.use(cookieParser());

// app.use(express.json());

// app.get("/", (req, res) => {

// bcrypt.compare("password","$2b$10$U375TkwCN/redzssK6X.Ce/AmVn3CwRpBTzaPrFFQW8voEeJtPgCa", function(err, result) {
//     // result == true
//     console.log(result);
// });
// // bcrypt.compare(someOtherPlaintextPassword, hash, function(err, result) {
// //     // result == false
// // });
// });

// app.get('/read', (req, res) => {
// bcrypt.genSalt(10, function(err, salt) {
//     bcrypt.hash("password", salt, function(err, hash) {
//         console.log(hash);
//         // Store hash in your password DB.
//     });
// });
// });
// app.get('/read', (req, res) => {
//    console.log(req.cookies);
//    res.send("read cookie");
// });
// app.listen(3000, () => {
//     console.log('Example app listening on port 3000!');
// });


// jstwebtoken

// const cookieParser = require('cookie-parser');
// const express = require('express');
// const jwt = require('jsonwebtoken');
// const app = express();
// app.use(express.json());
// app.use(cookieParser());
// app.get("/", (req, res) => {
//     const token = jwt.sign({ email:"gopal@gmail.com" }, "secretkey");

// res.cookie("token", token);
// res.send("Token set in cookie");
// });


// app.get('/read', (req, res) => {
//    let data =jwt.verify(req.cookies.token, "secretkey");
//    console.log(data);

// });

// app.listen(3000, () => {
//     console.log('Example app listening on port 3000!');
// });

// authorization
const express = require('express');
const app = express();
const jwt = require('jsonwebtoken');
const userModel = require('./models/user');
const cookieParser = require('cookie-parser');
const path = require('path');
const bcrypt = require('bcrypt');
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));

// ✅ Correct way
app.use(express.static(path.join(__dirname, 'public')));

app.use(cookieParser());

app.get("/", (req, res) => {
    res.render("index");
});
app.get("/home", (req, res) => {
    res.render("home");
});
app.get("/create", (req, res) => {
    res.render("index");  // create.ejs page
});


app.post("/create", async (req, res) => {
    const { username, email, password, age } = req.body;

    bcrypt.genSalt(10, function (err, salt) {
        if (err) return res.status(500).send("Error generating salt");

        bcrypt.hash(password, salt, async function (err, hash) {
            if (err) return res.status(500).send("Error hashing password");

            let createdUser = await userModel.create({
                username,
                email,
                password: hash,
                age
            });

            let token = jwt.sign({ email }, "ssssssss");
            res.cookie("token", token);

            return res.redirect("/login"); // ✅ single response
        });
    });
});


app.get("/login", (req, res) => {
    res.render("login");
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    let user = await userModel.findOne({ email });
    if (!user) return res.status(400).send("User not found");

    bcrypt.compare(password, user.password, function(err, result) {
        if (result) {
            let token = jwt.sign({ email }, "ssssssss");
            res.cookie("token", token);
            return res.redirect("/home");
        } else {
            return res.send("Password does not match");
        }
    });
});

app.get("/logout", (req, res) => {
    res.cookie("token","");
    res.redirect("/");

});
app.listen(3000, () => {
    console.log('Example app listening on port 3000!');
});

