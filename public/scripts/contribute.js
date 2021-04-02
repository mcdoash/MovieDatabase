document.getElementById("add-movie").addEventListener("submit", submit);

let personInput = document.getElementsByClassName("person");
for(let i=0; i<personInput.length; i++) {
    personInput[i].addEventListener("input", autofillPeople);
}
/*
let sections = document.getElementsByClassName("input-section");
for(let i=0; i<sections.length; i++) {
    sections[i].addEventListener("mouseleave", closeResults);
}
*/
let personAdder = document.getElementsByClassName("add-person");
for(let i=0; i<personAdder.length; i++) {
    personAdder[i].addEventListener("click", addPersonInput);
}


/*Check if any people match current input*/
function autofillPeople() {
    let possibleResults = [];

    //check if person matches input
    people.forEach(person => {
        let personSection = person.name.substr(0, this.value.length).toLowerCase();
        
        if(personSection == this.value.toLowerCase())
            possibleResults.push(person);
    });
    showResults(this, possibleResults);
}

/*Show a list of all matching results*/
function showResults(input, results) {
    let id = input.getAttribute("list");
    let datalist = document.getElementById(id);
    console.log(id);
    datalist.innerHTML = ""; //clear

    results.forEach(result => {
        let newItem = document.createElement("option");      
        //newItem.setAttribute("onClick", "setInput(this)");
        newItem.value = result.name;
        datalist.append(newItem);
    });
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


function addPersonInput() {
    let newInput = document.createElement("input");
    newInput.setAttribute("type", "text");

    let name = this.parentElement.childNodes[2].childNodes[0].getAttribute("name");
    newInput.setAttribute("name", name);

    this.parentElement.appendChild(newInput);
}


function submit(){
    event.preventDefault();
    let data = formatData(new FormData(event.target));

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

function formatData(data) {

    for(var pair of data.entries()) {
        console.log(pair[0]+ ": " + pair[1]);
     }
}