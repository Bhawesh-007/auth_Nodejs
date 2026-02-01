const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const routes = require('./router/friends.js')

let users = []

//now i want to check if user with same username already exist or not
const doesExist = (username) => {
    const user = users.find((ele) =>{ return (username===ele.username)});
    if(user){
        return true;
    }
    else return false;
}

// Check if the user with the given username and password exists
const authenticatedUser = (username, password) => {
    const user = users.filter((ele)=>{
    let b = (ele.username ===username) && (ele.password===password);
     if(b)return  true;
     else return false;    
})
}


const app = express();

app.use(session({
    secret : "fingertip",
    resave : false , //tells whter to write in db even if there is no change in the session
    saveUninitialized : false, // tells wheter to store an empty session
     
}))
app.use(express.urlencoded({ extended: true }));

app.use(express.json());

// Middleware to authenticate requests to "/friends" endpoint
// now once i have gained the token then it will be used at every request made by me
//so i have to make a funciton in which every request goes through a middleware
app.use("/friends", function auth(req, res, next) {
    // Check if user is logged in and has valid access token
    if(req.session.authorization){
        let tk = req.session.authorization['token'];
        //verify jwt token
        jwt.verify(tk,"access",(err,user)=>{
            if(!err){
                req.user = user;
                next();
            }
            else{
                return res.status(403).json({
                    message : "User not authenticated"
                })
            }
        })
        
    }
    else{
        return res.status(403).json({
            message : "User not logged in"
        })
    }
});
app.get('/',(req,res)=>{
    res.send("WELCOME !!")
})

// Login endpoint
// now this is the login page for the user
app.post("/login", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    if(!username || !password){
        return res.status(404).json({
            message : "Invalid Credentials"
        })
    }
    try{
        if(authenticatedUser(username,password)){
            let token = jwt.sign({
                data:password
            },
            'access',
            {expiresIn: 60*50},
        )
        req.session.authorization ={
            token ,
            username
        }
        return res.status(200).send("Logged in !!");
        }
    }
    catch(err){
        return res.status(500).json("error while logging!!",err);
    }
});

// Register a new user
app.post("/register", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

   
    if (username && password) {
    
        if (!doesExist(username)) {
            
           users.push({"username": username , "password":password});
            return res.status(200).json({message: "User successfully registered. Now you can login"});
        } else {
            return res.status(404).json({message: "User already exists!"});
        }
    }
    
    return res.status(404).json({message: "Unable to register user."});
});


const PORT =5000;

app.use("/friends", routes);

app.listen(PORT,()=>console.log("Server is running"));
