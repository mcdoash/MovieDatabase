const express = require('express');
let router = express.Router();

const mongoose = require("mongoose");
const ObjectId= require("mongoose").Types.ObjectId
let Movie = require("../models/movie-model");

//dummy session data
let testUser = require("../example-data/example-user.json");
let session = {loggedIn: false, user: testUser};

router.get("/", queryParser, loadMovies, sendMovies);
router.get("/:movieid", loadSingleMovie);

/*

*/
function queryParser(req, res, next) {
    try {
        if(!req.query.page || req.query.page < 1) 
            req.query.page = 1;
        req.query.page = Number(req.query.page);
    }
    catch {
        req.query.page = 1;
    }
    if(!req.query.title)
        req.query.title = "";
    //console.log(req.query.actors);
    if(!req.query.actors)
        req.query.actors = "";

    next();
    return;
}

function loadMovies(req, res, next) {
    Movie.getMovieNum(req.query, function(err, results){
		if(err) throw err
        res.resultNum = results;
		
        Movie.getMovies(req.query, function(err, results){
            if(err) throw err
            res.movies = results;
            next();
            return;
        });
	});
}

function sendMovies(req, res, next) {
    let title = "Most Popular Movies";
  
    //query params will be handled later
    if(Object.keys(req.query).length)
      title = "Search Results";

    //pagination data
    let section = {total: res.resultNum, page: req.query.page}
  
    res.status(200).render("../views/pages/movie-list.pug", {
        session: session, 
        title: title,
        type: "search", 
        section: section,
        movies: res.movies
    });
}
  
  
/*View a particular movie*/
function loadSingleMovie(req, res) {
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
      .render("../views/pages/movie.pug", {
        session: session, 
        title: result.title, 
        movie: result});
    });
}
  
/*View a particular movie's reviews*/
router.get("/:movieid/reviews", function(req, res) {
    res.status(200)
    .render("../views/pages/review-list", {
      session: session, 
      title: "Reviews for " + testMovie.Title, 
      type: "movies", 
      id: testMovie.id,
      average: testMovie.avgRating, 
      reviewList: testMovie.reviews});
});
  
/*Calculate a movie's average score*/
function getAverage(reviews) {
    let scores = reviews.map(review => (review.score));
    let avg = scores.reduce((a, b) => a + b) / scores.length;
    return avg.toFixed(1);
}

module.exports = router;