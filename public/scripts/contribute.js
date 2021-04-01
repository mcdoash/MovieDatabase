document.getElementById("add-movie").addEventListener("submit", submit);

document.getElementById("actors").addEventListener("input", autofillPeople);
document.getElementById("actor-input").addEventListener("mouseleave", closeResults);

document.getElementById("writers").addEventListener("input", autofillPeople);
document.getElementById("writers").addEventListener("focusout", closeResults);

document.getElementById("directors").addEventListener("input", autofillPeople);
document.getElementById("directors").addEventListener("focusout", closeResults);


/*Check if any people match current input*/
function autofillPeople() {
    let possibleResults = [];

    //check if person matches input
    people.forEach(person => {
        let personSection = person.name.substr(0, this.value.length).toLowerCase();
        
        if(personSection == this.value.toLowerCase())
            possibleResults.push(person);
    });
    showResults(this.parentElement, possibleResults);
}

/*Show a list of all matching results*/
function showResults(parent, results) {
    let resultList = document.createElement("div");
    resultList.classList.add("results");

    results.forEach(result => {
        let newItem = document.createElement("div");      
        newItem.classList.add("result");
        newItem.setAttribute("onClick", "setInput(this)");
        newItem.innerText = result.name;
        resultList.append(newItem);
    });
    parent.replaceChild(resultList, parent.childNodes[1]);
}

/*Set input value to selected result*/
function setInput(item) {
    let newInput = item.innerText;
    let input = item.parentElement.parentElement.childNodes[0];
    input.value = newInput;

    //clear all results
    item.parentElement.innerHTML = "";
}

/*Close result list when focus lost*/
function closeResults() {
    this.childNodes[1].innerHTML = "";
}

function submit(){
    event.preventDefault();
    let data = new FormData(event.target);



    for(var pair of data.entries()) {
        console.log(pair[0]+ ": " + pair[1]);
     }

	/*
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState==4 && this.status==200){
			alert("recipe saved");
		}
	}
	
	//Send a POST request to the server containing the recipe data
	req.open("POST", `/recipes`);
	req.setRequestHeader("Content-Type", "application/json");
	req.send(JSON.stringify(recipe));*/
}