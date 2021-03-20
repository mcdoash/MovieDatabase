const express = require("express");
let app = express();

const pug = require("pug");
app.set("view engine", "pug");

const mongoose = require("mongoose");
const ObjectId= require('mongoose').Types.ObjectId

let Movie = require("./models/movie-model");

mongoose.connect("mongodb://localhost/moviedb", {useNewUrlParser: true, useUnifiedTopology: true});
let db = mongoose.connection;

app.use(express.static("public"));

/*Test Data*/
//get test movie data
let exampleMovies = require("./movie-data/movie-data-10.json");
let testMovie = require("./example-data/example-movie.json");
testMovie.avgRating = getAverage(testMovie.reviews);

//get test person & user data
let testPerson = require("./example-data/example-person.json");
let testUser = require("./example-data/example-user.json");
testUser.recommended = exampleMovies;

//dummy session data
let session = {loggedIn: false, user: testUser};


/* Get Homepage */
app.get("/", function(req, res) {
  if(session.loggedIn)
    res.status(200)
    .send(pug.renderFile("views/pages/homepage.pug", {
      session: session, 
      title: "Movie Database", 
      user: testUser}));
  else
    res.status(200)
    .send(pug.renderFile("views/pages/index.pug", {
      session: session, 
      title: "Movie Database"}));
});


/*Get login page*/
app.get("/login", function(req, res) {
  res.status(200)
  .send(pug.renderFile("views/pages/signin.pug", {
    session: session, 
    title: "Log In"}));
});


/*Login user and redirect to homepage*/
app.post("/login", function(req, res) {
  //simulate logged-in in user
  session.loggedIn = true;
  testUser.username = "currentUser";
  res.statusCode = 200;
  res.redirect("/"); 
  return;
});


/*Logout user and redirect to homepage*/
app.get("/logout", function(req, res) {
  //simulate logging off user
  if(session.loggedIn) {
    session.loggedIn = false;
    testUser.username = "testUser";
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
    session: session, 
    title: "Advanced Search",
    people: []})); //people array for autocompletion
});


/*View a list of movies*/
app.get("/movies", function(req, res) {
  let title = "Most Popular Movies";

  //query params will be handled later
  if(Object.keys(req.query).length)
    title = "Search Results";

  //dummy pagination data
  let section = {total: exampleMovies.length,start: 0, end: 10}

  Movie.find(function(err, result){
    if(err){
      res.status(500).send("Error reading movies from database.");
      console.log(err);
			return;
    }
    res.status(200).send(pug.renderFile("views/pages/movie-list.pug", {
      session: session, 
      title: title,
      type: "search", 
      section: section,
      movies: result.slice(0, 10)
    }));
  });
});


/*View a particular movie*/
app.get("/movies/:movieid", function(req, res) {
  let id;
  try {
    id = new ObjectId(req.params.movieid);
  }
  catch(err) {
    res.status(404).send({error: "Movie not found"});
    return;
  }
  Movie.findById(req.params.movieid, function(err, result){
    if(err){
      res.status(500).send("Error reading movie from database.");
      console.log(err);
			return;
    }
    res.status(200)
    .send(pug.renderFile("views/pages/movie.pug", {
      session: session, 
      title: testMovie.Title, 
      movie: result}));
  });
});


/*View a particular movie's reviews*/
app.get("/movies/:movieid/reviews", function(req, res) {
  res.status(200)
  .send(pug.renderFile("views/pages/review-list.pug", {
    session: session, 
    title: "Reviews for " + testMovie.Title, 
    type: "movies", 
    id: testMovie.id,
    average: testMovie.avgRating, 
    reviewList: testMovie.reviews}));
});


/*View a particular person*/
app.get("/people/:personid", function(req, res) {
  res.status(200)
  .send(pug.renderFile("views/pages/person.pug", {
    session: session, 
    title: testPerson.name, 
    person: testPerson}));
});


/*View a particular user*/
app.get("/users/:userid", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  res.status(200)
  .send(pug.renderFile("views/pages/user.pug", {
    session: session, 
    title: thisUser.username, 
    user: thisUser}));
});


/*View a particular user's watchlist*/
app.get("/users/:userid/watchlist", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  //dummy pagination data
  let section = {total: 15, start: 0, end: 10}

  res.status(200)
  .send(pug.renderFile("views/pages/movie-list.pug", {
    session: session, 
    title: thisUser.username + "'s Watchlist",
    type: "watchlist", 
    section: section,
    movies: exampleMovies, 
    user: thisUser.username}));
});


/*View a particular user's reviews*/
app.get("/users/:userid/reviews", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  res.status(200)
  .send(pug.renderFile("views/pages/review-list.pug", {
    session: session, 
    title: testUser.username + "'s Reviews", 
    type: "users", 
    id: thisUser.username, 
    reviewList: thisUser.reviews}));
});


/*View a particular review of a user*/
app.get("/users/:userid/reviews/:reviewID", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;
  
  let review = thisUser.reviews[req.params.reviewID];
  if(review) {
    res.status(200)
    .send(pug.renderFile("views/pages/review-list.pug", {
      session: session, 
      title: testUser.username + "'s Review of " + review.movie.title, 
      type: "users", 
      id: thisUser.username, 
      reviewList: [review]}));
  }
  else {
    res.redirect("/404");
  }
});


/*Show the 404 page*/
app.get("/404", function(req, res) {
    res.status(404)
    .send(pug.renderFile("views/pages/error.pug", {
      session: session, 
      title: "404",
      error: "404: Resource Not Found"}));
});


/*Show the 401 page*/
app.get("/401", function(req, res) {
  res.status(401)
  .send(pug.renderFile("views/pages/error.pug", {
    session: session, 
    title: "401",
    error: "401: Non-Authorized Request"}));
});


/*Send 404 if any other request is made for now*/
app.use(function(req, res) {
if(req.accepts("html")) {
    res.redirect("/404");
  }
  else if(req.accepts("json")) {
    res.status(404).send({error: "Resource not found"});
  }
});


/*Calculate a movie's average score*/
function getAverage(reviews) {
  let scores = reviews.map(review => (review.score));
  let avg = scores.reduce((a, b) => a + b) / scores.length;
  return avg.toFixed(1);
}

//start server
db.on("error", console.error.bind(console, "Connection error."));

db.once("open", function() {
  app.listen(3000);
  console.log("Server running on port 3000");
});