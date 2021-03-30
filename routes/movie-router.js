const express = require('express');
let router = express.Router();

const mongoose = require("mongoose");
let Movie = require("../models/movie-model");


router.get("/", queryParser, loadMovies, sendMovies);
router.get("/:movieid", getPeople, getReviews, sendSingleMovie);


/*Get a particular movie*/
router.param("movieid", function(req, res, next, value) {
    Movie.getById(value, function(err, result) {
        if(err || !result) {
          req.app.locals.send404(req, res);
          return;
        }
        res.movie = result;
        next();
        return;
    });
});


/*

*/
function queryParser(req, res, next) {
    //ensure page is a number and default to 1 is undefined
    try {
        if(!req.query.page || req.query.page < 1) 
            req.query.page = 1;
        req.query.page = Number(req.query.page);
    }
    catch {
        req.query.page = 1;
    }

    //set other undefined query params to empty string
    if(!req.query.title) req.query.title = "";
    if(!req.query.actors) req.query.actors = "";
    if(!req.query.genre) req.query.genre = "";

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
    //define pagination data
    let section = {total: res.resultNum, page: req.query.page}
  
    res.status(200).render("pages/movie-list", {
        session: req.session, 
        title: "Search Movies",
        type: req.type, 
        section: section,
        movies: res.movies
    });
}
  

function getPeople(req, res, next) {
    res.movie.getPeople(function(err, results) {
        if(err) console.log(err);

        let d = results.filter(role => role.type === "director");
        res.movie.directors = d.map(role => role.person)

        let w = results.filter(role => role.type === "writer");
        res.movie.writers = w.map(role => role.person)

        let s = results.filter(role => role.type === "actor");
        res.movie.actors = s.map(role => role.person)

        next();
        return;
    });
}

function getReviews(req, res, next) {
    res.movie.getReviews(function(err, result) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
          }
          res.movie.reviews = result;
          next();
          return;
    });
}

/*Show a particular movie*/
function sendSingleMovie(req, res) {
    res.status(200)
      .render("../views/pages/movie.pug", {
        session: req.session, 
        title: res.movie.title, 
        movie: res.movie
    });
}
  
/*View a particular movie's reviews*/
router.get("/:movieid/reviews", function(req, res) {
    res.status(200)
    .render("../views/pages/review-list", {
      session: req.session, 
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