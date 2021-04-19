const express = require("express");
let router = express.Router();

const mongoose = require("mongoose");
let Person = require("../models/person-model");
let User = require("../models/user-model");
let Collab = require("../models/collab-model");

router.use(express.json());
router.use(express.urlencoded({extended: true}));

//get a json list of matching people names
router.get("/", sendPeople);

//create a new person
router.post("/", authContibute, createPerson); 

//get a specific person's page
router.get("/:personid", checkFollowing, getRoles, sendPerson);


/*Get a particular person*/
router.param("personid", function(req, res, next, value) {
  Collab.getPerson(value, function(err, result) {
    if(err || !result) {
      req.app.locals.send404(req, res);
      return;
    }
    res.person = result;
    next();
  });
});


/*Send a list of people matching a query string*/
function sendPeople(req, res) {
  let value = req.query.matching;
  if(!value) value = {}; //get all

  Person.searchPeople(value, function(err, results) {
    if(err) {
      console.log(err);
      res.status(500).send({error: "Internal Server Error. Could get people."});
      return;
    }
    res.people = results.map(result => result.name);
    res.status(200).send({results: res.people});
  });
}


/*Check if current user is following the requested person*/
function checkFollowing(req, res, next) {
  if(req.session.loggedIn) {
      User.isFollowing(req.session.username, res.person._id, function(err, result) {
          if(err) {
              console.log(err);
              req.app.locals.send500(req, res);
              return;
          }
          res.following = result;
          next();
      });
  }
  else {
      res.following = false;
      next();
  }
}


/*Get all the roles a person has fulfilled in all the movies they've appeared in*/
function getRoles(req, res, next) {
    res.person.getRoles(function(err, results) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
        }
        res.person.moviesDirected = results.directors;
        res.person.moviesWritten = results.writers;
        res.person.moviesStarred = results.actors;

        next();
    });
}

/*View a particular person*/
function sendPerson(req, res) {
  res.status(200).render("person", {
    session: req.session, 
    following: res.following,
    title: res.person.name, 
    person: res.person
  });
}


/*Ensure only contributors can create people*/
function authContibute(req, res, next) {
  if(!req.session.loggedIn || req.session.type != "contributor") {
      res.status(401).send({error: "You must be a contributor to create a person."});
      return;
  }
  next();
}

/*Create a new person with a given name*/
function createPerson(req, res) {
  //create new person with given name
  Person.create(req.body, function(err, result) {
    if(err) { //person already exists
      res.status(409).send({error: "Person with that name already exists."});
      return;
    }
    console.log("Created person '" + req.body.name + "'.")
    res.status(201).send({id: result._id});
  });
}

module.exports = router;