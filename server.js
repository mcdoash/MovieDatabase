const express = require("express");
let app = express();

const pug = require("pug");
app.set("view engine", "pug");
app.set("views", "./views/pages");


//set database data
const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost/moviedb", {
  useNewUrlParser: true, 
  useUnifiedTopology: 
  true, useCreateIndex: true,
  useFindAndModify: false
});

let db = mongoose.connection;
db.on("error", console.error.bind(console, "Connection error."));

let User = require("./models/user-model");
let Movie = require("./models/movie-model");


//set session data
const session = require("express-session");
app.use(
  session({
    secret: "It's a secret to everybody.",
    resave: true, 
    saveUninitialized: false
  })
);


app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({extended: true}));


//set routers
let movieRouter = require("./routes/movie-router");
let userRouter = require("./routes/user-router");
let personRouter = require("./routes/person-router");
app.use("/movies", movieRouter);
app.use("/users", userRouter);
app.use("/people", personRouter);


//handle requests to root
app.get("/", decideIndex);
app.get("/login", sendLogin);
app.post("/login", login);
app.get("/logout", logout);
app.get("/contribute", sendContribute);
app.get("/search", sendSearch);


/*Decide which index page to go to*/
function decideIndex(req, res) {
  if(req.session.loggedIn) sendHomepage(req, res);
  else sendIndex(req, res);
}

/*Send the logged-out homepage*/
function sendIndex(req, res) {
  Movie.getPopular(function(err, result) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.status(200).render("index", {
      session: req.session, 
      title: "Movie Database",
      movies: result
    });
  });
}

/*Send the logged-in homepage*/
function sendHomepage(req, res) {
  //retrieve user's info
  User.getInfo(req.session.username, function(err, user) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    //put in most recent order
    user.alerts.reverse();

    //get reccomended movies
    user.getSuggestions(function(err, result) {
      if(err) {
        console.log(err);
        req.app.locals.send500(req, res);
        return;
      }
      //send page
      res.status(200).render("homepage", {
        session: req.session, 
        title: "Movie Database", 
        user: user,
        recs: result
      });
    });
  });
}


/*Get login page*/
function sendLogin(req, res) {
  if(req.session.loggedIn) {
    res.status(400).render("error", {
      session: req.session, 
      title: "400",
      error: "400: Already Logged In"
    });
    return;
  }
  res.status(200).render("signin", {
    session: req.session, 
    title: "Log In"
  });
}


/*Log in user*/
function login(req, res) {
  //check if valid request
  if(req.session.loggedIn || !req.body.username || !req.body.password) {
    res.status(400).send({error: "Bad request. Missing data or already logged in."});
    return;
  }

  //check if credentials are valid
  User.login(req.body.username.toLowerCase(), req.body.password, function(err, result) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could not log in."});
      return;
    }
    //log in successful
    else if(result) {
      req.app.locals.logInUser(req, res, result);
      res.sendStatus(200);
    }
    //invalid info
    else {
      res.status(401).send({error: "Invalid credentials."});
    }
  });
}


/*Set session data for logged in user*/
app.locals.logInUser = function(req, res, user) {
  req.session.loggedIn = true;
  req.session.username = user.username;
  req.session.type = user.type;
  console.log(req.session.username + " logged in.")
  return;
}


/*Log out user and redirect to homepage*/
function logout(req, res) {
  if(req.session.loggedIn) {
    console.log(req.session.username + " logged off.");
    req.session.destroy();

    res.statusCode = 200;
    res.redirect("/");
    return;
  }
  else { //can't log out if not logged in
    req.app.locals.send401(req, res);
  }
}


/*View the contribution page*/
function sendContribute(req, res) {
  res.status(200).render("contribute", {
    session: req.session,
    title: "Contribute"
  });
}


/*View the advanced search page*/
function sendSearch(req, res) {
  res.status(200).render("search", {
    session: req.session, 
    title: "Advanced Search"
  });
}


/*Show the 404 page*/
app.locals.send404 = function(req, res) {
  if(req.accepts("html")) {
    res.status(404).render("error", {
      session: req.session, 
      title: "404",
      error: "404: Resource Not Found"
    });
  }
  else if(req.accepts("json")) {
    res.status(404).send({error: "Resource Not Found"});
  }
}

/*Show the 401 page*/
app.locals.send401 = function(req, res) {
  if(req.accepts("html")) {
    res.status(401).render("error", {
      session: req.session, 
      title: "401",
      error: "401: Non-Authorized Request"
    });
  }
  else if(req.accepts("json")) {
    res.status(401).json({error: "Non-Authorized Request"});
  }
}

/*Show the 500 page*/
app.locals.send500 = function(req, res) {
  if(req.accepts("html")) {
    res.status(500).render("error", {
      session: req.session, 
      title: "500",
      error: "500: Internal Server Error"
    });
  }
  else if(req.accepts("json")) {
    res.status(500).send({error: "Internal Server Error"});
  }
}


//Send 404 if any other request is made 
app.use("*", function(req, res) {
  req.app.locals.send404(req, res);
  return;
});


//start server
db.once("open", function() {
  app.listen(3000);
  console.log("Server running on port 3000");
});