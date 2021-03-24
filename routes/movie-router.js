const express = require('express');
let router = express.Router();

const mongoose = require("mongoose");
let Movie = require("../models/movie-model");
let Role = require("../models/role-model");
let Person = require("../models/person-model");

//dummy session data
let testUser = require("../example-data/example-user.json");
let session = {loggedIn: false, user: testUser};

router.get("/", queryParser, loadMovies, test, sendMovies);
router.get("/:movieid", sendSingleMovie);


/*Get a particular movie*/
router.param("movieid", function(req, res, next, value) {
    Movie.findById(value, function(err, result) {
        if(err) {
            res.redirect("/404");
            return;
        }
        req.movie = result;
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

function test(req, res, next) {
    /*Person.find({name: new RegExp("Albert", 'i')}, function(err, results) {
        results.forEach(result => {
            console.log(result.name);
            Role.findRole(res.movies[0], result, function(err, result) {
                if(err) console.log(err);
                console.log(result);
            });
        });
    });*/
    next();
    return;
}

function sendMovies(req, res, next) {
    //define pagination data
    let section = {total: res.resultNum, page: req.query.page}
  
    res.status(200).render("../views/pages/movie-list.pug", {
        session: session, 
        title: "Search Movies",
        type: req.type, 
        section: section,
        movies: res.movies
    });
}
  

/*Show a particular movie*/
function sendSingleMovie(req, res) {
    res.status(200)
      .render("../views/pages/movie.pug", {
        session: session, 
        title: req.movie.title, 
        movie: req.movie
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