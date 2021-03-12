/*
{
  Title: 'The Ballad of Cable Hogue',
  Year: '1970',
  Rated: 'R',
  Released: '18 Mar 1970',
  Runtime: '121 min',
  Genre: [ 'Comedy', 'Drama', 'Romance', 'Western' ],
  Director: [ 'Sam Peckinpah' ],
  Writer: [ 'John Crawford', 'Edmund Penney' ],
  Actors: [
    'Jason Robards',
    'Stella Stevens',
    'David Warner',
    'Strother Martin'
  ],
  Plot: 'A hobo accidentally stumbles onto a water spring, and creates a profitable way station in the middle of the desert.',
  Awards: '1 win & 1 nomination.',
  Poster: 'https://m.media-amazon.com/images/M/MV5BMTQwMjkwNjE0Ml5BMl5BanBnXkFtZTgwOTU5ODIyMTE@._V1_SX300.jpg'
}
*/

const express = require("express");
const fs = require("fs");
const pug = require("pug");

let app = express();
app.set("view engine", "pug");

app.use(express.static("public"));
app.use(express.json());

/*Test Data*/
//get test movie data
let exampleMovies = require("./movie-data/movie-data-10.json");
let testMovie = require("./example-data/example-movie.json");
testMovie.avgRating = getAverage(testMovie.reviews);

//get test person & user data
let testPerson = require("./example-data/example-person.json");
let testUser = require("./example-data/example-user.json");

let loggedIn = false; //dummy logged-in state


/* Get Homepage */
app.get("/", function(req, res) {
  res.statusCode = 200;
  if(loggedIn)
    res.write(pug.renderFile("views/pages/homepage.pug", {session: {loggedIn: loggedIn, user: testUser}, title: "Movie Database", user: testUser}));
  else
    res.write(pug.renderFile("views/pages/index.pug", {session: {loggedIn: loggedIn, user: testUser}, title: "Movie Database"}));
  return;
});


/*Get login page*/
app.get("/login", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/signin.pug", {session: {loggedIn: loggedIn, user: testUser}, title: "Log In"}));
  return;
});


/*Login user and redirect to homepage*/
app.post("/login", function(req, res) {
  res.statusCode = 200;
  //simulate logged-in in user
  loggedIn = true;
  testUser.username = "currentUser";
  res.redirect("/");
  return;
});


/*Logout user and redirect to homepage*/
app.get("/logout", function(req, res) {
  res.statusCode = 200;
  //simulate no user logged in
  loggedIn = false;
  testUser.username = "testUser";
  res.redirect("/");
  return;
});


/*View a list of movies*/
app.get("/movies", function(req, res) {
  let title = "Most Popular Movies";

  //query params will be handled later
  if(Object.keys(req.query).length)
    title = "Search Results";
    
  res.statusCode = 200;

  //show first 10 movies for now
  res.write(pug.renderFile("views/pages/movie-list.pug", {session: {loggedIn: loggedIn, user: testUser}, title: title, movies: exampleMovies.slice(0, 10)}));
  return;
});


/*View a particular movie*/
app.get("/movies/:movieid", function(req, res) {
    res.statusCode = 200;
    res.write(pug.renderFile("views/pages/movie.pug", {session: {loggedIn: loggedIn, user: testUser}, title: testMovie.Title, movie: testMovie}));
	  return;
});


/*View a particular movie's reviews*/
app.get("/movies/:movieid/reviews", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/review-list.pug", {session: {loggedIn: loggedIn, user: testUser}, title: "Reviews for " + testMovie.Title, 
        type: "movies", 
        id: testMovie.id,
        average: testMovie.avgRating, 
        reviewList: testMovie.reviews}));
  return;
});


/*View a particular person*/
app.get("/people/:personid", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/person.pug", {session: {loggedIn: loggedIn, user: testUser}, title: testPerson.name, person: testPerson}));
  return;
});


/*View a particular user*/
app.get("/users/:userid", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/user.pug", {session: {loggedIn: loggedIn, user: testUser}, title: thisUser.username, user: thisUser}));
  return;
});


/*View a particular user's watchlist*/
app.get("/users/:userid/watchlist", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/movie-list.pug", {session: {loggedIn: loggedIn, user: testUser}, title: thisUser.username + "'s Watchlist", movies: exampleMovies, user: thisUser.username}));
  return;
});


/*View a particular user's reviews*/
app.get("/users/:userid/reviews", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/review-list.pug", {session: {loggedIn: loggedIn, user: testUser}, 
        title: testUser.username + "'s Reviews", 
        type: "users", 
        id: thisUser.username, 
        reviewList: thisUser.reviews}));
  return;
});


/*View the contribution page*/
app.get("/contribute", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/contribute.pug", {session: {loggedIn: loggedIn, user: testUser}, title: "Contribute"}));
  return;
});


/*Show the 404 page*/
app.get("/404", function(req, res) {
    res.write(pug.renderFile("views/pages/404.pug", {session: {loggedIn: loggedIn, user: testUser}}));
    return;
});


/*Send 404 if any other request is made*/
app.use(function(req, res) {
  res.statusCode = 404;

  if(req.accepts("html")) {
    res.redirect("/404");
  }
  else if(req.accepts("json")) {
    res.send({error: "Resource not found"});
    return;
  }
});


/*Calculate a movie's average score*/
function getAverage(reviews) {
  let scores = reviews.map(review => (review.score));
  let avg = scores.reduce((a, b) => a + b) / scores.length;
  return avg.toFixed(1);
}

//start server
app.listen(3000);
console.log("Server running on port 3000");