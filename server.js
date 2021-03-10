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


app.get("/movies", function(req, res) {
  let title = "Most Popular Movies";

  //query params will be handled later
  if(Object.keys(req.query).length)
    title = "Search Results";
    
  res.statusCode = 200;

  //show first 10 movies for now
  res.write(pug.renderFile("views/pages/movie-list.pug", {title: title, movies: exampleMovies.slice(0, 10)}));
  return;
});

app.get("/movies/:movieid", function(req, res) {
    res.statusCode = 200;
    res.write(pug.renderFile("views/pages/movie.pug", {title: testMovie.Title, movie: testMovie}));
	  return;
});

app.get("/movies/:movieid/reviews", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/review-list.pug", {title: "Reviews for " + testMovie.Title, 
        type: "movies", 
        id: testMovie.id,
        average: testMovie.avgRating, 
        reviewList: testMovie.reviews}));
  return;
});

app.get("/people/:personid", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/person.pug", {title: testPerson.name, person: testPerson}));
  return;
});

app.get("/users/:userid", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/user.pug", {title: testUser.username, user: testUser}));
  return;
});

app.get("/users/:userid/watchlist", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/movie-list.pug", {title: testUser.username + "'s Watchlist", movies: exampleMovies}));
  return;
});

app.get("/users/:userid/reviews", function(req, res) {
  res.statusCode = 200;
  res.write(pug.renderFile("views/pages/review-list.pug", {title: testUser.username + "'s Reviews", 
        type: "users", 
        id: testUser.username, 
        reviewList: testUser.reviews}));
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