const express = require("express");
let app = express();

const pug = require("pug");
app.set("view engine", "pug");

const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost/moviedb", {useNewUrlParser: true, useUnifiedTopology: true, useCreateIndex: true});
let db = mongoose.connection;

let User = require("./models/user-model");
let Movie = require("./models/movie-model");


const session = require("express-session");
app.use(
  session({
    secret: "It's a secret to everybody.",
    resave: true, 
    saveUninitialized: false
  })
);


let movieRouter = require("./routes/movie-router");
app.use("/movies", movieRouter);

let userRouter = require("./routes/user-router");
app.use("/users", userRouter);

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({extended: true}));


/*Test Data*/
//get test movie data
let exampleMovies = require("./movie-data/movie-data-10.json");
let testMovie = require("./example-data/example-movie.json");
testMovie.avgRating = getAverage(testMovie.reviews);

//get test person & user data
let testPerson = require("./example-data/example-person.json");
let testUser = require("./example-data/example-user.json");
testUser.recommended = exampleMovies;


app.post("/login", login);


/* Get Homepage */
app.get("/", function(req, res) {
  if(req.session.loggedIn) sendHomepage(req, res);
  else sendIndex(req, res);
  return;
});

function sendIndex(req, res) {
  Movie.getPopular(function(err, result) {
    if(err) console.log(err);
    res.status(200).render("pages/index", {
      session: req.session, 
      title: "Movie Database",
      movies: result
    });
  });
}

function sendHomepage(req, res) {
  //change to recs
  Movie.getPopular(function(err, result) {
    if(err) console.log(err);
    res.status(200).render("pages/homepage", {
      session: req.session, 
      title: "Movie Database", 
      user: req.session.user,
      recs: result
    });
  });
}

/*Get login page*/
app.get("/login", function(req, res) {
  res.status(200).render("pages/signin", {
    session: req.session, 
    title: "Log In"
  });
});


/*Login user and redirect to homepage*/
function login(req, res) {
  if(req.session.loggedIn) {
    console.log("Already logged in");
    return;
  }
  
  User.login(req.body.username, req.body.password, function(err, user) {
    if(err) console.log(err);
    if(user) {
      req.session.loggedIn = true;
      req.session.user = user;
      console.log(user.username + " logged in.")
      res.statusCode = 200;
      res.redirect("/"); 
      return;
    }
    else res.redirect("/401");
    return;
  });
  
}


/*Logout user and redirect to homepage*/
app.get("/logout", function(req, res) {
  //simulate logging off user
  if(req.session.loggedIn) {
    console.log(req.session.user.username + " logged off.");
    req.session.destroy();

    res.statusCode = 200;
    res.redirect("/");
    return;
  }
  else {
    res.redirect("/401");
  }
});


/*View the contribution page*/
app.get("/contribute", function(req, res) {
  res.status(200)
  .send(pug.renderFile("views/pages/contribute.pug", {
    session: session, 
    title: "Contribute",
    people: []})); //eventual people array for autocompletion
});


/*View the advanced search page*/
app.get("/search", function(req, res) {
  res.status(200)
  .send(pug.renderFile("views/pages/search.pug", {
    session: req.session, 
    title: "Advanced Search",
    people: []})); //people array for autocompletion
});



/*View a particular person*/
app.get("/people/:personid", function(req, res) {
  res.status(200)
  .send(pug.renderFile("views/pages/person.pug", {
    session: session, 
    title: testPerson.name, 
    person: testPerson}));
});


/*Show the 404 page*/
app.locals.send404 = function(req, res) {
  if(req.accepts("html")) {
    res.status(404)
    .send(pug.renderFile("views/pages/error.pug", {
      session: session, 
      title: "404",
      error: "404: Resource Not Found"
    }));
  }
  else if(req.accepts("json")) {
    res.status(404).send({error: "Resource Not Found"});
  }
}


/*Show the 401 page*/
app.locals.send401 = function(req, res) {
  if(req.accepts("html")) {
    res.status(401).render("pages/error.pug", {
      session: session, 
      title: "401",
      error: "401: Non-Authorized Request"
    });
  }
  else if(req.accepts("json")) {
    res.status(401).send({error: "Non-Authorized Request"});
  }
}


/*Show the 500 page*/
app.locals.send500 = function(req, res) {
  if(req.accepts("html")) {
    res.status(500)
    .send(pug.renderFile("views/pages/error.pug", {
      session: session, 
      title: "500",
      error: "500: Internal Server Error"
    }));
  }
  else if(req.accepts("json")) {
    res.status(500).send({error: "Internal Server Error"});
  }
}


/*Send 404 if any other request is made for now
app.use(function(req, res) {
if(req.accepts("html")) {
  req.app.locals.send404(req, res);
  }
  else if(req.accepts("json")) {
    res.status(404).send({error: "Resource not found"});
  }
});*/


/*Calculate a movie's average score*/
function getAverage(reviews) {
  let scores = reviews.map(review => (review.score));
  let avg = scores.reduce((a, b) => a + b) / scores.length;
  return avg.toFixed(1);
}

db.on("error", console.error.bind(console, "Connection error."));

//start server
db.once("open", function() {
  app.listen(3000);
  console.log("Server running on port 3000");
});