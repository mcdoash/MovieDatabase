const express = require("express");
let router = express.Router();

router.get("/", queryParser, getMovies, showMovies);
router.get("/:movieid", getMovie, showMovie);
router.get("/:movieid/reviews", getReviews, showReviews);

function queryParser(req, res, next) {
    next();
}

function getMovie(req, res, next) {
    next();
}

function getMovies(req, res, next) {
    next();
}

/*View a list of movies*/
function showMovies(req, res, next) {
    let title = "Most Popular Movies";

    //query params will be handled later
    if(Object.keys(req.query).length)
        title = "Search Results";

    //dummy pagination data
    let section = {total: exampleMovies.length,start: 0, end: 10}

    //show first 10 movies for now
    res.status(200)
    .send(pug.renderFile("views/pages/movie-list.pug", {
        session: session, 
        title: title,
        type: "search", 
        section: section,
        movies: exampleMovies.slice(0, 10)}));
}
  
  
/*View a particular movie*/
function showMovie(req, res, next) {
      res.status(200)
      .send(pug.renderFile("views/pages/movie.pug", {
        session: session, 
        title: testMovie.Title, 
        movie: testMovie}));
  }
  

  function getReviews(req, res, next) {
    next();
}
  
  /*View a particular movie's reviews*/
 function showReviews(req, res, next) {
    res.status(200)
    .send(pug.renderFile("views/pages/review-list.pug", {
      session: session, 
      title: "Reviews for " + testMovie.Title, 
      type: "movies", 
      id: testMovie.id,
      average: testMovie.avgRating, 
      reviewList: testMovie.reviews}));
  }

/*Calculate a movie's average score*/
function getAverage(reviews) {
    let scores = reviews.map(review => (review.score));
    let avg = scores.reduce((a, b) => a + b) / scores.length;
    return avg.toFixed(1);
  }

module.exports = router;