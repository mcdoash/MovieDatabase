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

//get test data
let sampleData = JSON.parse(fs.readFileSync("movie-data/movie-data-10.json"));
let testMovie = sampleData[2];
testMovie.reviews = [
    {author: "Test Person 1",
    score: 7,
    text: "This is a test review! It's quite short."},
    {author: "Test Person 2",
    score: 5,
    text: "This is a test review! It's much longer. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis posuere, neque at posuere auctor, orci nibh pellentesque lorem, nec posuere sapien erat nec quam. Phasellus id mi non nisl varius imperdiet in a lorem. Proin luctus imperdiet elit. Proin commodo ac erat sed congue."}
];

app.get("/movies/:movieid", function(req, res) {
    res.statusCode = 200;
    res.write(pug.renderFile("views/pages/movie.pug", {movie: testMovie}));
	return;
});

//start server
server.listen(3000);
console.log("Server running on port 3000");