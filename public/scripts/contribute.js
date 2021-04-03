document.getElementById("add-person").addEventListener("submit", submitPerson);
document.getElementById("add-movie").addEventListener("submit", submitMovie);

let personInput = document.getElementsByClassName("person");
for(let i=0; i<personInput.length; i++) {
    personInput[i].addEventListener("input", autofillPeople);
}

//add event listeners for 
let sections = document.getElementsByClassName("input-section");
for(let i=0; i<sections.length; i++) {
    sections[i].addEventListener("mouseleave", closeResults);
}

/*Check if any people match current input*/
function autofillPeople() {
    let input = this;
    let value = this.value.split(", ");
    value = value[value.length-1]; //get last
    
    let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4 && this.status == 200){
			showResults(input.parentElement, JSON.parse(this.responseText).results);
		}
	}
	req.open("GET", "/people?matching=" + value);
	req.setRequestHeader("Content-Type", "application/json");
	req.send();
}

/*Show a list of all matching results*/
function showResults(parent, results) {
    let resultList = document.createElement("div");
    resultList.classList.add("results");

    results.forEach(result => {
        let newItem = document.createElement("div");      
        newItem.classList.add("result");
        newItem.setAttribute("onClick", "setInput(this)");
        newItem.innerText = result;
        resultList.append(newItem);
    });
    parent.replaceChild(resultList, parent.childNodes[1]);
}

/*Set input value to selected result*/
function setInput(item) {
    let input = item.parentElement.parentElement.childNodes[0];
    let inputVals = input.value.split(", ");
    
    if(inputVals.length == 1) {
        input.value = item.innerText;
    }
    //add all but last to new input value
    else { 
        let newInput = "";  //better??
        for (let i=0; i<inputVals.length-1; i++)
            newInput += inputVals[i] + ", ";

        newInput += item.innerText;
        input.value = newInput;
    }
    //clear all results at reset focus
    item.parentElement.innerHTML = ""; 
    input.focus();
}

/*Close result list when focus lost*/
function closeResults() {
    this.childNodes[1].innerHTML = "";
}


function addPersonInput() {
    let newInput = document.createElement("input");
    newInput.setAttribute("type", "text");

    let name = this.parentElement.childNodes[2].childNodes[0].getAttribute("name");
    newInput.setAttribute("name", name);

    this.parentElement.appendChild(newInput);
}

function submitMovie(){
    event.preventDefault();
    let data = formatData(new FormData(event.target));
    console.log(data);
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            //redirect to new movie page
            if(this.status == 201){
                let movieID = JSON.parse(this.responseText).id;

                alert("Successfully created movie.")
                window.location.href = "/movies/" + movieID;
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
	}
	req.open("POST", "/movies");
	req.setRequestHeader("Content-Type", "application/json");
	req.send(data);
}

function formatData(data) {
    //turn formdata into object
    var dataObj = {};
    data.forEach((value, key) => {
        console.log(key + ": " + value);
        console.log();
        dataObj[key] = value;
    });
    console.log(dataObj);
    console.log("\n\n");

    //convert values to arrays
    dataObj.genre = dataObj.genre.split(", ");
    dataObj.writers = dataObj.writers.split(", ");
    dataObj.directors = dataObj.directors.split(", ");
    dataObj.actors = dataObj.actors.split(", ");

    return JSON.stringify(dataObj);
}

function submitPerson(){
    event.preventDefault();
    let person = {};
    person.name = document.forms["add-person"]["name"].value;
    console.log(JSON.stringify(person));
    
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            //redirect to new movie page
            if(this.status == 201){
                let personID = JSON.parse(this.responseText).id;

                alert("Successfully created person.")
                window.location.href = "/people/" + personID;
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
	}
	req.open("POST", "/people");
	req.setRequestHeader("Content-Type", "application/json");
	req.send(JSON.stringify(person));
}