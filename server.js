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
const server = require("http").createServer(app);
app.set("view engine", "pug");

//serve static files
app.use(express.static("public"));

//get test movie data
let exampleMovies = JSON.parse(fs.readFileSync("movie-data/movie-data-10.json"));
let testMovie = JSON.parse(fs.readFileSync("example-data/example-movie.json"));
testMovie.avgRating = getAverage(testMovie.reviews);

//get test person data
let testPerson = JSON.parse(fs.readFileSync("example-data/example-person.json"));

//get test user data
let testUser = JSON.parse(fs.readFileSync("example-data/example-user.json"));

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

app.get("/login", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/signin.pug", {session: {loggedIn: loggedIn, user: testUser}, title: "Log In"}));
  return;
});

app.post("/login", function(req, res) {
  res.statusCode = 200;
  //simulate logged-in in user
  loggedIn = true;
  testUser.username = "currentUser";
  res.redirect("/");
  return;
});

app.get("/logout", function(req, res) {
  res.statusCode = 200;
  //simulate no user logged in
  loggedIn = false;
  testUser.username = "testUser";
  res.redirect("/");
  return;
});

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

app.get("/movies/:movieid", function(req, res) {
    res.statusCode = 200;
    res.write(pug.renderFile("views/pages/movie.pug", {session: {loggedIn: loggedIn, user: testUser}, title: testMovie.Title, movie: testMovie}));
	  return;
});

app.get("/movies/:movieid/reviews", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/review-list.pug", {session: {loggedIn: loggedIn, user: testUser}, title: "Reviews for " + testMovie.Title, 
        type: "movies", 
        id: testMovie.id,
        average: testMovie.avgRating, 
        reviewList: testMovie.reviews}));
  return;
});

app.get("/people/:personid", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/person.pug", {session: {loggedIn: loggedIn, user: testUser}, title: testPerson.name, person: testPerson}));
  return;
});

app.get("/users/:userid", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/user.pug", {session: {loggedIn: loggedIn, user: testUser}, title: thisUser.username, user: thisUser}));
  return;
});


app.get("/users/:userid/watchlist", function(req, res) {
  //simulate different users
  let thisUser = {...testUser};
  thisUser.username = req.params.userid;

  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/movie-list.pug", {session: {loggedIn: loggedIn, user: testUser}, title: thisUser.username + "'s Watchlist", movies: exampleMovies}));
  return;
});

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

app.get("/contribute", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/contribute.pug", {session: {loggedIn: loggedIn, user: testUser}, user: testUser}));
  return;
});

function getAverage(reviews) {
  let scores = reviews.map(review => (review.score));
  let avg = scores.reduce((a, b) => a + b) / scores.length;
  return avg.toFixed(1);
}

//start server
server.listen(3000);
console.log("Server running on port 3000");