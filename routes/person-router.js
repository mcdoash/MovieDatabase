const express = require("express");
let router = express.Router();

const mongoose = require("mongoose");
let Person = require("../models/person-model");
let Collab = require("../models/collab-model");

router.use(express.json());
router.use(express.urlencoded({extended: true}));

router.get("/", sendPeople);
router.post("/", authContibute, createPerson); 

router.get("/:personid", getRoles, sendPerson);


/*Get a particular person*/
router.param("personid", function(req, res, next, value) {
  Collab.getPerson(value, function(err, result) {
    if(err || !result) {
      req.app.locals.send404(req, res);
      return;
    }
    res.person = result;
    next();
    return;
  });
});


/*Send a list of people matching a query string*/
function sendPeople(req, res) {
  let value = req.query.matching;
  if(!value) value = {}; //get all

  Person.searchPeople(value, function(err, results) {
    if(err) {
      console.log(err);
      req.app.locals.send500(req, res);
      return;
    }
    res.people = results.map(result => result.name);
    res.status(200).send({results: res.people});
  });
}


function getRoles(req, res, next) {
    res.person.getRoles(function(err, results) {
        if(err) {
            console.log(err);
            req.app.locals.send500(req, res);
            return;
        }
        let d = results.filter(role => role.type === "director");
        res.person.moviesDirected = d.map(role => role.movie);

        let w = results.filter(role => role.type === "writer");
        res.person.moviesWritten = w.map(role => role.movie);

        let s = results.filter(role => role.type === "actor");
        res.person.moviesStarred = s.map(role => role.movie);

        next();
        return;
    });
}

/*View a particular person*/
function sendPerson(req, res) {
  res.status(200).render("pages/person", {
    session: req.session, 
    title: res.person.name, 
    person: res.person
  });
}


function authContibute(req, res, next) {
  if(!req.session.loggedIn || req.session.type != "contributor") {
      res.status(401).send({error: "You must be a contributor to create a person."});
      return;
  }
  next();
  return;
}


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