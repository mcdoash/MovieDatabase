const express = require("express");
let router = express.Router();

const mongoose = require("mongoose");
let User = require("../models/user-model");
let Review = require("../models/review-model");

let testUser = require("../example-data/example-user.json");
let exampleMovies = require("../movie-data/movie-data-10.json");
testUser.recommended = exampleMovies;

//dummy session data
let fakeSession = {loggedIn: false, user: testUser};


router.get("/:userid", getReviews, sendUser);
router.get("/:userid/watchlist", getWatchlist, sendWatchlist);
router.get("/:userid/reviews", getReviews, sendReviewList);
router.get("/:userid/reviews/:reviewID", getOneReview, sendSingleReview);


/*Get a particular user*/
router.param("userid", function(req, res, next, value) {
  User.findByUsername(value, function(err, result) {
      if(err || !result) {
          res.redirect("/404");
          return;
      }
      res.user = result;
      next();
      return;
  });
});


function getOneReview(req, res, next) {
  Review.getReview(req.params.reviewID, function(err, results) {
    if(err) {
      res.redirect("/404");
      return;
    }
    res.review = results;
    next();
    return;
  });
}

function getReviews(req, res, next) {
  Review.getUserReviews(res.user._id, function(err, results) {
    if(err) console.log(err);
    res.user.reviews = results;
    next();
    return;
  });
}

/*View a particular user*/
function sendUser(req, res, next) {
  res.status(200).render("pages/user.pug", {
    session: fakeSession, 
    title: res.user.username, 
    user: res.user});
}
  
/*fully populate a user's watchlist*/
function getWatchlist(req, res, next) {
  res.user.populateMovies(function(err, result) {
    if(err) console.log(err);
    res.user = result;
    next();
    return;
  });
}
  
/*View a particular user's watchlist*/
function sendWatchlist(req, res) {
  res.status(200).render("pages/movie-list", {
    session: fakeSession, 
    title: res.user.username + "'s Watchlist",
    type: "watchlist",
    movies: res.user.moviesWatched, 
    user: res.user.username
  });
}


/*View a particular user's reviews*/
function sendReviewList(req, res) {
  res.status(200).render("pages/review-list", {
    session: fakeSession, 
    title: res.user.username + "'s Reviews", 
    type: "users", 
    id: res.user.username, 
    reviewList: res.user.reviews
  });
}


/*View a particular review of a user*/
function sendSingleReview(req, res) {
  res.status(200).render("pages/review-list", {
    session: fakeSession, 
    title: res.user.username + "'s Review of " + res.review.movie.title, 
    type: "users", 
    id: res.user.username, 
    reviewList: [res.review]
  });
}

module.exports = router;